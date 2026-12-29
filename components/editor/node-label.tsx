"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
} from "react";

import { cn } from "@/lib/utils";

/**
 * Typography shared by the shown label and the editing textarea. Because both
 * use exactly these classes in the same grid cell, starting or ending an edit
 * never moves or reflows the text.
 */
const TEXT_CLASSES =
  "col-start-1 row-start-1 w-full break-words whitespace-pre-wrap font-medium leading-[1.3] tracking-[-0.005em]";

interface NodeLabelProps {
  label: string;
  placeholder: string;
  isEditing: boolean;
  /** Called with the new text on every keystroke. */
  onLabelChange: (label: string) => void;
  /** Called on blur or Escape, with the final text. */
  onEditingEnd: (label: string) => void;
  className?: string;
  style?: CSSProperties;
}

/** A node label that turns into a textarea in place while editing. */
export function NodeLabel({
  label,
  placeholder,
  isEditing,
  onLabelChange,
  onEditingEnd,
  className,
  style,
}: NodeLabelProps) {
  if (isEditing) {
    return (
      <LabelEditor
        initialLabel={label}
        placeholder={placeholder}
        onLabelChange={onLabelChange}
        onEditingEnd={onEditingEnd}
        className={className}
        style={style}
      />
    );
  }

  const isEmpty = label.length === 0;
  return (
    <div className="grid w-full">
      <div
        className={cn(TEXT_CLASSES, className, isEmpty && "opacity-40")}
        style={style}
      >
        {isEmpty ? placeholder : label}
      </div>
    </div>
  );
}

interface LabelEditorProps extends Omit<NodeLabelProps, "label" | "isEditing"> {
  initialLabel: string;
}

function LabelEditor({
  initialLabel,
  placeholder,
  onLabelChange,
  onEditingEnd,
  className,
  style,
}: LabelEditorProps) {
  // The draft is local so typing never waits on a sync round trip; every
  // change is also reported so collaborators see it live.
  const [draft, setDraft] = useState(initialLabel);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const hasEnded = useRef(false);

  // React Flow keeps a new node hidden until it has been measured, and a
  // hidden element cannot take focus, so retry for a few frames.
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    let frame = 0;
    let attempts = 0;
    const focus = () => {
      textarea.focus();
      if (document.activeElement === textarea) {
        textarea.setSelectionRange(
          textarea.value.length,
          textarea.value.length,
        );
      } else if (attempts++ < 30) {
        frame = requestAnimationFrame(focus);
      }
    };
    focus();
    return () => cancelAnimationFrame(frame);
  }, []);

  function end() {
    // Escape unmounts the textarea, which can also fire blur: report once.
    if (hasEnded.current) return;
    hasEnded.current = true;
    onEditingEnd(draft);
  }

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setDraft(event.target.value);
    onLabelChange(event.target.value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Keep canvas shortcuts (delete, arrows, ...) from firing while typing.
    event.stopPropagation();
    if (event.key === "Escape") end();
  }

  return (
    <div className="grid w-full">
      {/* Invisible mirror sizes the box; the textarea overlays the same cell. */}
      <div
        aria-hidden
        className={cn(TEXT_CLASSES, className, "invisible")}
        style={style}
      >
        {`${draft}​`}
      </div>
      <textarea
        ref={textareaRef}
        value={draft}
        placeholder={placeholder}
        aria-label="Label"
        rows={1}
        spellCheck={false}
        className={cn(
          TEXT_CLASSES,
          className,
          "nodrag nopan nowheel m-0 resize-none [text-align:inherit] overflow-hidden border-0 bg-transparent p-0 text-inherit caret-current outline-none placeholder:text-current placeholder:opacity-40",
        )}
        style={style}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={end}
      />
    </div>
  );
}
