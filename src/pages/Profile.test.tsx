import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Profile from "./Profile";
import api from "../api/axios";

// Borde del sistema: la API HTTP. Todo lo demas corre con codigo real.
jest.mock("../api/axios", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() },
}));

const EMAIL = "ana@mail.com";

const renderProfileScreen = () =>
  render(
    <AuthProvider>
      <MemoryRouter>
        <Navbar />
        <Profile />
      </MemoryRouter>
    </AuthProvider>
  );

beforeEach(() => {
  localStorage.clear();
  sessionStorage.setItem("token", "t");
  sessionStorage.setItem("refreshToken", "r");
  sessionStorage.setItem("email", EMAIL);
  sessionStorage.setItem("role", "Admin");
  (api.get as jest.Mock).mockResolvedValue({
    data: { id: 1, email: EMAIL, role: "Admin", addresses: [], studies: [] },
  });
});

const navbarAvatar = () =>
  within(screen.getByRole("navigation")).getByRole("img", { name: `Avatar de ${EMAIL}` });

test("sin foto, el navbar muestra la inicial del usuario", async () => {
  renderProfileScreen();
  await screen.findByRole("button", { name: /cambiar foto/i });

  expect(navbarAvatar()).toHaveTextContent("A");
});

test("al elegir un avatar generado en el perfil, se ve tambien en el navbar", async () => {
  renderProfileScreen();

  fireEvent.click(await screen.findByRole("button", { name: /cambiar foto/i }));
  fireEvent.click(screen.getByRole("button", { name: /elegir avatar/i }));
  fireEvent.click(screen.getAllByRole("button", { name: /^avatar generado/i })[0]);
  fireEvent.click(screen.getByRole("button", { name: /^guardar$/i }));

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(navbarAvatar()).toHaveAttribute("src", expect.stringMatching(/^data:image\/svg\+xml/));
});

test("al quitar la foto, el navbar vuelve a mostrar la inicial", async () => {
  renderProfileScreen();

  fireEvent.click(await screen.findByRole("button", { name: /cambiar foto/i }));
  fireEvent.click(screen.getByRole("button", { name: /elegir avatar/i }));
  fireEvent.click(screen.getAllByRole("button", { name: /^avatar generado/i })[0]);
  fireEvent.click(screen.getByRole("button", { name: /^guardar$/i }));

  fireEvent.click(screen.getByRole("button", { name: /cambiar foto/i }));
  fireEvent.click(screen.getByRole("button", { name: /quitar foto/i }));

  expect(navbarAvatar()).toHaveTextContent("A");
  expect(navbarAvatar()).not.toHaveAttribute("src");
});
