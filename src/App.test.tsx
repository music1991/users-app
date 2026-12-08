import { render, screen } from "@testing-library/react";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";

jest.mock("./api/axios", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() },
}));

test("sin sesion iniciada, la app abre en el login", async () => {
  sessionStorage.clear();
  render(
    <AuthProvider>
      <App />
    </AuthProvider>
  );

  expect(
    await screen.findByRole("heading", { name: /iniciar sesión/i })
  ).toBeInTheDocument();
});
