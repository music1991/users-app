import { useAvatar } from "../useAvatar";
import { useTranslation } from "../../../i18n/I18nProvider";

const SIZES = {
  sm: "w-9 h-9 text-sm",
  md: "w-12 h-12 text-base",
  lg: "w-24 h-24 text-3xl",
  xl: "w-40 h-40 text-5xl",
};

const PALETTE = [
  "bg-sky-100 text-sky-700",
  "bg-violet-100 text-violet-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-indigo-100 text-indigo-700",
];

const colorFor = (email: string) => {
  const hash = Array.from(email).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return PALETTE[hash % PALETTE.length];
};

interface UserAvatarProps {
  email: string;
  size?: keyof typeof SIZES;
  /** Imagen a mostrar en lugar de la guardada (vista previa del editor). */
  src?: string | null;
  className?: string;
}

function UserAvatar({ email, size = "md", src, className = "" }: UserAvatarProps) {
  const stored = useAvatar(email);
  const { t } = useTranslation();
  const image = src === undefined ? stored : src;
  const label = t("avatar.alt", { email });
  const base = `${SIZES[size]} rounded-full shrink-0 ring-2 ring-white shadow-sm ${className}`;

  if (image) {
    return <img src={image} alt={label} className={`${base} object-cover bg-gray-100`} />;
  }

  return (
    <div
      role="img"
      aria-label={label}
      className={`${base} ${colorFor(email)} flex items-center justify-center font-bold select-none`}
    >
      {email.charAt(0).toUpperCase()}
    </div>
  );
}

export default UserAvatar;
