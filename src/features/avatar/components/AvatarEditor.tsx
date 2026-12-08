import { ChangeEvent, useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import { Camera, Check, ImageUp, RefreshCw, Smile, Trash2, X } from "lucide-react";
import { toast } from "react-toastify";
import UserAvatar from "./UserAvatar";
import { avatarStore, useAvatar } from "../useAvatar";
import { cropImage, PixelArea } from "../lib/cropImage";
import {
  AVATAR_STYLES,
  AvatarStyle,
  GeneratedAvatar,
  generateAvatars,
} from "../lib/avatarGenerator";
import { useTranslation } from "../../../i18n/I18nProvider";

const GALLERY_SIZE = 12;

type Mode = "menu" | "gallery" | "camera" | "crop";

interface AvatarEditorProps {
  email: string;
  isOpen: boolean;
  onClose: () => void;
}

function AvatarEditor({ email, isOpen, onClose }: AvatarEditorProps) {
  const { t } = useTranslation();
  const current = useAvatar(email);
  const [draft, setDraft] = useState<string | null>(current);
  const [mode, setMode] = useState<Mode>("menu");

  const [style, setStyle] = useState<AvatarStyle>("avataaars");
  const [gallery, setGallery] = useState<GeneratedAvatar[]>([]);

  const [photo, setPhoto] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<PixelArea | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraReady, setCameraReady] = useState(false);

  useEffect(() => {
    // Al abrir se parte de la foto guardada; al cerrar se vuelve al menu,
    // lo que tambien apaga la camara si estaba encendida.
    setMode("menu");
    if (isOpen) setDraft(current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (mode === "gallery") setGallery(generateAvatars(style, GALLERY_SIZE));
  }, [mode, style]);

  useEffect(() => {
    if (mode !== "camera") return;
    let cancelled = false;

    const start = async () => {
      try {
        setCameraReady(false);
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } catch {
        toast.error(t("avatar.cameraError"));
        setMode("menu");
      }
    };
    start();

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [mode, t]);

  if (!isOpen) return null;

  const startCrop = (source: string) => {
    setPhoto(source);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setMode("crop");
  };

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(t("avatar.invalidFile"));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => startCrop(reader.result as string);
    reader.readAsDataURL(file);
  };

  const capture = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    startCrop(canvas.toDataURL("image/png"));
  };

  const applyCrop = async () => {
    if (!photo || !area) return;
    try {
      setDraft(await cropImage(photo, area));
      setMode("menu");
    } catch {
      toast.error(t("avatar.cropError"));
    }
  };

  const save = () => {
    try {
      if (draft) avatarStore.save(email, draft);
      else avatarStore.remove(email);
      toast.success(t("avatar.saved"));
      onClose();
    } catch {
      // localStorage lleno o bloqueado (por ejemplo, navegacion privada).
      toast.error(t("avatar.saveError"));
    }
  };

  const remove = () => {
    avatarStore.remove(email);
    toast.info(t("avatar.removed"));
    onClose();
  };

  const optionButton =
    "flex items-center gap-3 w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="avatar-editor-title"
        className="w-full max-w-lg rounded-2xl bg-white shadow-xl p-6 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-5">
          <h3 id="avatar-editor-title" className="text-xl font-bold text-gray-800">
            {t("avatar.title")}
          </h3>
          <button
            onClick={onClose}
            aria-label={t("common.close")}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {mode === "menu" && (
          <div className="space-y-5">
            <div className="flex justify-center">
              <UserAvatar email={email} size="xl" src={draft} />
            </div>

            <div className="grid gap-2">
              <button className={optionButton} onClick={() => fileInputRef.current?.click()}>
                <ImageUp size={18} /> {t("avatar.upload")}
              </button>
              <button className={optionButton} onClick={() => setMode("camera")}>
                <Camera size={18} /> {t("avatar.takePhoto")}
              </button>
              <button className={optionButton} onClick={() => setMode("gallery")}>
                <Smile size={18} /> {t("avatar.choose")}
              </button>
            </div>

            <div className="flex flex-wrap justify-between gap-3 pt-2">
              <button
                onClick={remove}
                disabled={!current}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-red-600 hover:bg-red-50 transition disabled:opacity-40"
              >
                <Trash2 size={16} /> {t("avatar.remove")}
              </button>
              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-gray-200 text-gray-800 hover:bg-gray-300 transition"
                >
                  {t("common.cancel")}
                </button>
                <button
                  onClick={save}
                  disabled={draft === current}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition disabled:opacity-50"
                >
                  <Check size={16} /> {t("common.save")}
                </button>
              </div>
            </div>
          </div>
        )}

        {mode === "gallery" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {AVATAR_STYLES.map((option) => (
                <button
                  key={option}
                  onClick={() => setStyle(option)}
                  aria-pressed={style === option}
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition ${
                    style === option
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {t(`avatar.style.${option}`)}
                </button>
              ))}
              <button
                onClick={() => setGallery(generateAvatars(style, GALLERY_SIZE))}
                className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100"
              >
                <RefreshCw size={14} /> {t("avatar.regenerate")}
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {gallery.map((avatar, index) => (
                <button
                  key={avatar.seed}
                  aria-label={t("avatar.generated", { n: index + 1 })}
                  onClick={() => {
                    setDraft(avatar.dataUri);
                    setMode("menu");
                  }}
                  className="rounded-xl border-2 border-gray-100 p-1 hover:border-blue-400 transition"
                >
                  <img src={avatar.dataUri} alt="" className="w-full rounded-lg" />
                </button>
              ))}
            </div>

            <button onClick={() => setMode("menu")} className="text-sm text-gray-600 hover:underline">
              {t("common.back")}
            </button>
          </div>
        )}

        {mode === "camera" && (
          <div className="space-y-4">
            <div className="mx-auto w-64 h-64 rounded-full overflow-hidden bg-black">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                onCanPlay={() => setCameraReady(true)}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setMode("menu")}
                className="px-4 py-2 rounded-xl bg-gray-200 text-gray-800 hover:bg-gray-300 transition"
              >
                {t("common.back")}
              </button>
              <button
                onClick={capture}
                disabled={!cameraReady}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition disabled:opacity-50"
              >
                <Camera size={16} /> {t("avatar.capture")}
              </button>
            </div>
          </div>
        )}

        {mode === "crop" && photo && (
          <div className="space-y-4">
            <div className="relative mx-auto w-full max-w-sm aspect-square rounded-2xl overflow-hidden bg-gray-900">
              <Cropper
                image={photo}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, pixels) => setArea(pixels)}
              />
            </div>
            <label className="flex items-center gap-3 text-sm text-gray-600">
              {t("avatar.zoom")}
              <input
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(event) => setZoom(Number(event.target.value))}
                className="flex-1 accent-blue-600"
              />
            </label>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setMode("menu")}
                className="px-4 py-2 rounded-xl bg-gray-200 text-gray-800 hover:bg-gray-300 transition"
              >
                {t("common.cancel")}
              </button>
              <button
                onClick={applyCrop}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition"
              >
                <Check size={16} /> {t("avatar.usePhoto")}
              </button>
            </div>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFile}
        />
      </div>
    </div>
  );
}

export default AvatarEditor;
