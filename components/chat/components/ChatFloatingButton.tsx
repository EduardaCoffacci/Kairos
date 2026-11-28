
"use client";

import Image from "next/image";

interface ChatFloatingButtonProps {
  isOpen: boolean;
  onClick: () => void;
}

export default function ChatFloatingButton({
  isOpen,
  onClick,
}: ChatFloatingButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isOpen ? "Fechar atendimento" : "Abrir atendimento"}
      aria-expanded={isOpen}
      aria-controls="chat-window"
      className="chat-animado relative ml-auto flex h-[62px] w-[62px] items-center justify-center rounded-full transition-transform duration-300 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--kairos-orange)] motion-reduce:animate-none sm:h-[68px] sm:w-[68px]"
    >
      <span className="relative block h-full w-full overflow-hidden rounded-full border-4 border-white bg-[var(--kairos-orange)] shadow-xl">
        <Image
          src="/atendente.jpg"
          alt=""
          fill
          sizes="68px"
          className="object-cover"
        />
      </span>

      <span
        aria-hidden="true"
        className="absolute bottom-1 right-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-green-500"
      />
    </button>
  );
}
