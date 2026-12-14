import type { ReactNode } from "react";

type GothicFrameProps = {
  children: ReactNode;
  title?: string;
  className?: string;
};

export default function GothicFrame({
  children,
  title,
  className = "",
}: GothicFrameProps) {
  return (
    <section className={`gothic-frame ${className}`}>
      <span className="gothic-corner top-left" aria-hidden="true" />
      <span className="gothic-corner top-right" aria-hidden="true" />
      <span className="gothic-corner bottom-left" aria-hidden="true" />
      <span className="gothic-corner bottom-right" aria-hidden="true" />

      <div className="gothic-frame-crest" aria-hidden="true">
        <img src="/assets/ui/star.png" alt="" />
      </div>

      {title && <h2 className="gothic-frame-title">{title}</h2>}

      <div className="gothic-frame-content">{children}</div>
    </section>
  );
}
