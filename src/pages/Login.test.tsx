import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import { I18nProvider } from "../i18n/I18nProvider";
import Login from "./Login";

jest.mock("../api/axios", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() },
}));

const renderLogin = () =>
  render(
    <I18nProvider>
      <AuthProvider>
        <MemoryRouter>
          <Login />
        </MemoryRouter>
      </AuthProvider>
    </I18nProvider>
  );

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

test("por defecto la pantalla de login esta en espanol", () => {
  renderLogin();
  expect(screen.getByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
});

test("al elegir otro idioma, los textos del login cambian", () => {
  renderLogin();

  fireEvent.click(screen.getByRole("button", { name: "English" }));
  expect(screen.getByRole("heading", { name: "Sign in" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Deutsch" }));
  expect(screen.getByRole("heading", { name: "Anmelden" })).toBeInTheDocument();
});

test("el idioma elegido se recuerda al volver a abrir la app", () => {
  const { unmount } = renderLogin();
  fireEvent.click(screen.getByRole("button", { name: "English" }));
  unmount();

  renderLogin();

  expect(screen.getByRole("heading", { name: "Sign in" })).toBeInTheDocument();
  expect(document.documentElement.lang).toBe("en");
});

test("los mensajes de validacion tambien se traducen", async () => {
  renderLogin();
  fireEvent.click(screen.getByRole("button", { name: "English" }));

  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

  expect((await screen.findAllByText("Required")).length).toBeGreaterThan(0);
});
