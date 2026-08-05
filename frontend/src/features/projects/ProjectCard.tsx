import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import { ShowMore, type ShowMoreRef } from "@re-dev/react-truncate";
import { detectBackdropTone } from "@lib/image-tone";
import "./ProjectCard.css";

interface Props {
  index: number;
  title: string;
  description: string;
  href: string;
  image: string;
  viewText: string;
  showMoreText: string;
  showLessText: string;
}

export default function ProjectCard({
  index,
  title,
  description,
  href,
  image,
  viewText,
  showMoreText,
  showLessText,
}: Props) {
  const cardRef = useRef<HTMLElement>(null);
  const showMoreRef = useRef<ShowMoreRef>(null);
  const [expanded, setExpanded] = useState(false);
  const [mediaTone, setMediaTone] = useState<"light" | "dark" | null>(null);
  const num = String(index + 1).padStart(2, "0");

  useEffect(() => {
    let cancelled = false;
    detectBackdropTone(image).then((tone) => {
      if (cancelled || tone === null) return;
      setMediaTone(tone);
    });
    return () => {
      cancelled = true;
    };
  }, [image]);

  const toggleLines = (event: MouseEvent<HTMLSpanElement>) => {
    showMoreRef.current?.toggleLines(event);
  };

  const toggleLinesOnKey = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    showMoreRef.current?.toggleLines(
      event as unknown as MouseEvent<HTMLSpanElement>,
    );
  };

  const mediaStyle: CSSProperties | undefined =
    mediaTone === "light"
      ? ({ "--card-media-bg": "var(--color-paper)" } as CSSProperties)
      : undefined;

  return (
    <article ref={cardRef} className="project-card reveal">
      <div className="project-card__num eyebrow" aria-hidden="true">
        {num}
      </div>

      <a
        href={href}
        className="project-card__media"
        data-tone={mediaTone ?? "unknown"}
        style={mediaStyle}
        aria-label={`${viewText}: ${title}`}
      >
        <img
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          className="project-card__image"
        />
      </a>

      <div className="project-card__body">
        <h3 className="project-card__title display">
          <a href={href}>{title}</a>
        </h3>

        <div className={`project-card__desc${expanded ? " is-expanded" : ""}`}>
          <ShowMore
            ref={showMoreRef}
            lines={3}
            more={
              <span>
                {"... "}
                <span
                  role="button"
                  tabIndex={0}
                  className="project-card__toggle-anchor project-card__toggle"
                  onClick={toggleLines}
                  onKeyDown={toggleLinesOnKey}
                >
                  {showMoreText}
                </span>
              </span>
            }
            less={
              <span>
                {" "}
                <span
                  role="button"
                  tabIndex={0}
                  className="project-card__toggle-anchor project-card__toggle"
                  onClick={toggleLines}
                  onKeyDown={toggleLinesOnKey}
                >
                  {showLessText}
                </span>
              </span>
            }
            onToggle={(isExpanded: boolean) => setExpanded(isExpanded)}
          >
            {description}
          </ShowMore>
        </div>

        <a href={href} className="project-card__cta" aria-label={`${viewText}: ${title}`}>
          <span>{viewText}</span>
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  );
}
