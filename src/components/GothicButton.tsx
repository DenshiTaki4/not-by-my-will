import type { ButtonHTMLAttributes } from "react";

type GothicButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "gold" | "astral" | "burgundy" | "ghost";
};

export default function GothicButton({
  children,
  variant = "gold",
  className = "",
  type = "button",
  ...props
}: GothicButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`gothic-button gothic-button--${variant} ${className}`}
    >
      <span className="gothic-button-symbol" aria-hidden="true">
        ✧
      </span>

      <span className="gothic-button-text">{children}</span>

      <span className="gothic-button-symbol" aria-hidden="true">
        ✧
      </span>
    </button>
  );
}
