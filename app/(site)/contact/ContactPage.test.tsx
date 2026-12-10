import { render, screen, fireEvent } from "@testing-library/react";
import ContactPage from "./page";
import { ChatProvider } from "@/app/(site)/context/ChatContext";

describe("ContactPage", () => {
  it("deve renderizar o título da página", () => {
    render(
      <ChatProvider>
        <ContactPage />
      </ChatProvider>,
    );

    expect(
      screen.getByRole("heading", { name: "Entre em Contato" }),
    ).toBeInTheDocument();
  });
});

it("deve renderizar todos os campos do formulário", () => {
  render(
    <ChatProvider>
      <ContactPage />
    </ChatProvider>,
  );

  expect(screen.getByPlaceholderText("Digite seu nome")).toBeInTheDocument();
  expect(screen.getByPlaceholderText("seu@email.com")).toBeInTheDocument();
});

it("deve apresentar erro quando o nome tiver menos de 3 caracteres", async () => {
  render(
    <ChatProvider>
      <ContactPage />
    </ChatProvider>,
  );

  const campoNome = screen.getByPlaceholderText("Digite seu nome");

  fireEvent.change(campoNome, {
    target: { value: "Ana" },
  });

  fireEvent.change(campoNome, {
    target: { value: "Al" },
  });

  fireEvent.blur(campoNome);

  expect(
    await screen.findByText(/O nome deve ter no mínimo 3 caracteres/i),
  ).toBeInTheDocument();
});
it("não deve apresentar erro quando o nome for válido", async () => {
  render(
    <ChatProvider>
      <ContactPage />
    </ChatProvider>,
  );

  const campoNome = screen.getByPlaceholderText("Digite seu nome");

  fireEvent.change(campoNome, {
    target: { value: "Maria" },
  });

  fireEvent.blur(campoNome);

  expect(
    screen.queryByText(/O nome deve ter no mínimo 3 caracteres/i),
  ).not.toBeInTheDocument();
});
