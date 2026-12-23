import { useEffect, useState } from "react";
import {
  EditorContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  useEditor,
} from "@tiptap/react";
import { Node } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Columns2,
  FilePlus2,
  Heading2,
  Heading3,
  Heading4,
  ImagePlus,
  Italic,
  Link2,
  Link2Off,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Trash2,
  Underline as UnderlineIcon,
  Undo2,
} from "lucide-react";
import toast from "react-hot-toast";
import { blogService, resolveBlogImageUrl } from "../../services/blogService";

const ARTICLE_TEMPLATE = `
<p>Introduce your topic clearly in one or two concise paragraphs.</p>
<h2>What is Induction Heating?</h2>
<p>Explain the core concept and why it matters in industrial manufacturing.</p>
<h2>How Does It Work?</h2>
<p>Describe the process step by step in clear, technical language.</p>
<h2>Key Benefits</h2>
<ul>
  <li>Energy efficiency and faster heating cycles</li>
  <li>Precise, localised temperature control</li>
  <li>Clean, non-contact operation</li>
</ul>
<h2>Industrial Applications</h2>
<p>Highlight the main industries and components that benefit from this solution.</p>
<h2>Conclusion</h2>
<p>Summarise the key takeaways and invite readers to contact HF Power Technologies.</p>
`.trim();

function ToolbarButton({ active, onClick, title, disabled, children }) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg transition-colors disabled:opacity-35 ${
        active
          ? "bg-[#980E16] text-white"
          : "text-[#414854] hover:bg-[#E5E7EB]/70 hover:text-[#171717]"
      }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span className="mx-1 h-5 w-px bg-[#E5E7EB]" aria-hidden="true" />;
}

function ResizableImageNode({ node, updateAttributes, deleteNode, selected }) {
  const align = node.attrs.align || "center";
  const width = node.attrs.width || "50%";

  const wrapperClass =
    align === "left"
      ? "float-left mr-6 mb-4 mt-1"
      : align === "right"
        ? "float-right ml-6 mb-4 mt-1"
        : align === "full"
          ? "block w-full my-6 clear-both"
          : "block mx-auto my-6 clear-both";

  return (
    <NodeViewWrapper
      as="figure"
      className={`relative ${wrapperClass}`}
      style={{
        width: align === "full" ? "100%" : width,
        maxWidth: align === "left" || align === "right" ? "48%" : "100%",
      }}
      data-drag-handle
    >
      {selected && (
        <div
          contentEditable={false}
          className="absolute -top-11 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-lg border border-[#E5E7EB] bg-white px-2 py-1 shadow-lg"
        >
          <button
            type="button"
            title="Image Left (Text Right)"
            onClick={() => updateAttributes({ align: "left" })}
            className={`cursor-pointer rounded p-1.5 ${
              align === "left" ? "bg-[#980E16] text-white" : "text-[#414854] hover:bg-[#F5F6F8]"
            }`}
          >
            <AlignLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Center"
            onClick={() => updateAttributes({ align: "center" })}
            className={`cursor-pointer rounded p-1.5 ${
              align === "center" ? "bg-[#980E16] text-white" : "text-[#414854] hover:bg-[#F5F6F8]"
            }`}
          >
            <AlignCenter className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Image Right (Text Left)"
            onClick={() => updateAttributes({ align: "right" })}
            className={`cursor-pointer rounded p-1.5 ${
              align === "right" ? "bg-[#980E16] text-white" : "text-[#414854] hover:bg-[#F5F6F8]"
            }`}
          >
            <AlignRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Full Width"
            onClick={() => updateAttributes({ align: "full", width: "100%" })}
            className={`cursor-pointer rounded p-1.5 ${
              align === "full" ? "bg-[#980E16] text-white" : "text-[#414854] hover:bg-[#F5F6F8]"
            }`}
          >
            <AlignJustify className="h-3.5 w-3.5" />
          </button>
          <span className="mx-0.5 h-4 w-px bg-[#E5E7EB]" />
          {["25%", "50%", "75%", "100%"].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => updateAttributes({ width: w })}
              className={`cursor-pointer rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                width === w ? "bg-[#980E16] text-white" : "text-[#414854] hover:bg-[#F5F6F8]"
              }`}
            >
              {w}
            </button>
          ))}
          <span className="mx-0.5 h-4 w-px bg-[#E5E7EB]" />
          <button
            type="button"
            title="Delete Image"
            onClick={deleteNode}
            className="cursor-pointer rounded p-1.5 text-[#DC2626] hover:bg-[#FEF2F2]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      <img
        src={node.attrs.src}
        alt={node.attrs.alt || ""}
        data-align={align}
        data-width={width}
        style={{ width: "100%", margin: 0 }}
        className={`block h-auto w-full rounded-xl transition-shadow ${
          selected ? "ring-2 ring-[#980E16] ring-offset-2" : ""
        }`}
      />
    </NodeViewWrapper>
  );
}

const FlexibleImage = Image.extend({
  draggable: true,
  addAttributes() {
    return {
      ...this.parent?.(),
      align: {
        default: "center",
        parseHTML: (el) => el.getAttribute("data-align") || "center",
        renderHTML: (attrs) => ({ "data-align": attrs.align || "center" }),
      },
      width: {
        default: "50%",
        parseHTML: (el) => el.style.width || el.getAttribute("data-width") || "50%",
        renderHTML: (attrs) => ({
          "data-width": attrs.width || "50%",
          style: `width: ${attrs.width || "50%"};`,
        }),
      },
    };
  },
  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageNode);
  },
});

const GALLERY_LAYOUTS = [
  { id: "stacked", label: "Stacked" },
  { id: "cols-2", label: "2 Cols" },
  { id: "cols-3", label: "3 Cols" },
  { id: "cols-4", label: "4 Cols" },
  { id: "30-70", label: "30:70" },
  { id: "70-30", label: "70:30" },
];

function GalleryNodeView({ node, updateAttributes, deleteNode, selected }) {
  const layout = node.attrs.layout || "cols-2";
  const gap = Number(node.attrs.gap ?? 16);
  const images = Array.isArray(node.attrs.images) ? node.attrs.images : [];

  return (
    <NodeViewWrapper className="relative my-6" data-drag-handle>
      {selected && (
        <div
          contentEditable={false}
          className="mb-2 flex flex-wrap items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 shadow-md"
        >
          <span className="text-[11px] font-bold text-[#980E16]">Layout:</span>
          {GALLERY_LAYOUTS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => updateAttributes({ layout: l.id })}
              className={`cursor-pointer rounded px-2 py-0.5 text-[11px] font-semibold ${
                layout === l.id
                  ? "bg-[#980E16] text-white"
                  : "text-[#414854] hover:bg-[#F5F6F8]"
              }`}
            >
              {l.label}
            </button>
          ))}
          <span className="mx-1 h-4 w-px bg-[#E5E7EB]" />
          <span className="text-[11px] font-bold text-[#6B7280]">Gap:</span>
          {[8, 16, 24].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => updateAttributes({ gap: g })}
              className={`cursor-pointer rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                gap === g
                  ? "bg-[#980E16] text-white"
                  : "text-[#414854] hover:bg-[#F5F6F8]"
              }`}
            >
              {g}px
            </button>
          ))}
          <span className="mx-1 h-4 w-px bg-[#E5E7EB]" />
          <button
            type="button"
            title="Delete Gallery"
            onClick={deleteNode}
            className="cursor-pointer rounded p-1 text-[#DC2626] hover:bg-[#FEF2F2]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div
        className={`blog-gallery-grid blog-gallery-${layout} ${
          selected ? "rounded-xl ring-2 ring-[#980E16] ring-offset-2" : ""
        }`}
        style={{ gap: `${gap}px` }}
      >
        {images.map((img, i) => (
          <img
            key={`${img.src}-${i}`}
            src={img.src}
            alt={img.alt || ""}
            className="h-60 w-full rounded-xl object-cover"
          />
        ))}
      </div>
    </NodeViewWrapper>
  );
}

const ImageGalleryExtension = Node.create({
  name: "imageGallery",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      layout: { default: "cols-2" },
      gap: { default: 16 },
      images: { default: [] },
    };
  },
  parseHTML() {
    return [
      {
        tag: "div[data-blog-gallery]",
        getAttrs: (el) => ({
          layout: el.getAttribute("data-layout") || "cols-2",
          gap: Number(el.getAttribute("data-gap") || 16),
          images: Array.from(el.querySelectorAll("img")).map((img) => ({
            src: img.getAttribute("src") || "",
            alt: img.getAttribute("alt") || "",
          })),
        }),
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    const layout = HTMLAttributes.layout || "cols-2";
    const gap = Number(HTMLAttributes.gap ?? 16);
    const images = Array.isArray(HTMLAttributes.images)
      ? HTMLAttributes.images
      : [];
    return [
      "div",
      {
        "data-blog-gallery": "true",
        "data-layout": layout,
        "data-gap": String(gap),
        class: `blog-gallery-grid blog-gallery-${layout}`,
        style: `gap: ${gap}px;`,
      },
      ...images.map((img) => ["img", { src: img.src, alt: img.alt || "" }]),
    ];
  },
  addNodeView() {
    return ReactNodeViewRenderer(GalleryNodeView);
  },
});

function BlogRichTextEditor({ value = "", onChange }) {
  const [fullscreen, setFullscreen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] } }),
      Underline,
      Link.configure({ openOnClick: false }),
      FlexibleImage.configure({ inline: false }),
      ImageGalleryExtension,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({
        placeholder:
          "Start writing your article content here... Use H2 for main sections and H3 for subsections.",
      }),
    ],
    content: value || "",
    onUpdate: ({ editor: ed }) => {
      onChange?.(ed.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (value && editor.getHTML() !== value && !editor.isFocused) {
      editor.commands.setContent(value, false);
    }
  }, [editor, value]);

  if (!editor) return null;

  const plainText = editor.getText().trim();
  const wordCount = plainText ? plainText.split(/\s+/).length : 0;
  const charCount = plainText.length;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const handleInsertLink = () => {
    const prev = editor.getAttributes("link").href || "";
    const url = window.prompt("Enter link URL (https://...):", prev);
    if (url === null) return;
    if (!url.trim()) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  };

  const handleUploadImage = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    try {
      for (const file of files) {
        const res = await blogService.uploadImage(file);
        const src = resolveBlogImageUrl(res.imageUrl);
        editor
          .chain()
          .focus()
          .setImage({ src, alt: file.name, align: "center", width: "50%" })
          .run();
      }
      toast.success(
        files.length > 1
          ? `${files.length} images inserted! Click any image to align Left/Center/Right.`
          : "Image inserted! Click it to align Left/Center/Right."
      );
    } catch {
      toast.error("Failed to upload image.");
    } finally {
      e.target.value = "";
    }
  };

  const handleUploadTwoImages = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length < 2) {
      toast.error("Please select 2 or more images for a gallery row.");
      e.target.value = "";
      return;
    }
    try {
      const results = await Promise.all(
        files.map((f) => blogService.uploadImage(f))
      );
      const images = results.map((r, i) => ({
        src: resolveBlogImageUrl(r.imageUrl),
        alt: files[i].name,
      }));
      editor
        .chain()
        .focus()
        .insertContent({
          type: "imageGallery",
          attrs: { layout: "cols-2", gap: 16, images },
        })
        .run();
      toast.success(
        `${images.length} images inserted! Click the gallery to switch layouts (Stacked, 2/3/4 Cols, 30:70, 70:30).`
      );
    } catch {
      toast.error("Failed to upload images.");
    } finally {
      e.target.value = "";
    }
  };

  const handleInsertTemplate = () => {
    if (
      plainText.length > 20 &&
      !window.confirm("Insert template? This will append below existing content.")
    ) {
      return;
    }
    editor.chain().focus().insertContent(ARTICLE_TEMPLATE).run();
    toast.success("Article template inserted.");
  };

  return (
    <div
      className={`overflow-hidden rounded-[14px] border border-[#E5E7EB] bg-white shadow-[0_4px_20px_rgba(15,23,42,0.05)] ${
        fullscreen ? "fixed inset-4 z-50 flex flex-col" : ""
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-5 py-3.5">
        <div>
          <h3 className="font-heading text-sm font-bold text-[#172033]">
            Article Content Editor
          </h3>
          <p className="text-xs text-[#6B7280]">
            Use H2 headings for main sections and H3 for subsections.
          </p>
        </div>
      </div>

      {/* Formatting Toolbar */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2">
        <ToolbarButton
          title="Paragraph"
          active={editor.isActive("paragraph")}
          onClick={() => editor.chain().focus().setParagraph().run()}
        >
          <Pilcrow className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Heading 2"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
        >
          <Heading2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Heading 3"
          active={editor.isActive("heading", { level: 3 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
        >
          <Heading3 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Heading 4"
          active={editor.isActive("heading", { level: 4 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 4 }).run()
          }
        >
          <Heading4 className="h-4 w-4" />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          title="Bold (Ctrl+B)"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Italic (Ctrl+I)"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Underline (Ctrl+U)"
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Strikethrough"
          active={editor.isActive("strike")}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Clear Formatting"
          onClick={() =>
            editor.chain().focus().unsetAllMarks().clearNodes().run()
          }
        >
          <RemoveFormatting className="h-4 w-4" />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          title="Align Left"
          active={editor.isActive({ textAlign: "left" })}
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
        >
          <AlignLeft className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Align Center"
          active={editor.isActive({ textAlign: "center" })}
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
        >
          <AlignCenter className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Align Right"
          active={editor.isActive({ textAlign: "right" })}
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
        >
          <AlignRight className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Justify"
          active={editor.isActive({ textAlign: "justify" })}
          onClick={() => editor.chain().focus().setTextAlign("justify").run()}
        >
          <AlignJustify className="h-4 w-4" />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          title="Bullet List"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Numbered List"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Blockquote"
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Horizontal Divider"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
        >
          <Minus className="h-4 w-4" />
        </ToolbarButton>

        <Divider />

        <label
          title="Upload One or Multiple Images"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#414854] hover:bg-[#E5E7EB]/70 hover:text-[#171717]"
        >
          <ImagePlus className="h-4 w-4" />
          <input
            type="file"
            multiple
            accept="image/png,image/webp,image/jpeg,image/avif"
            className="sr-only"
            onChange={handleUploadImage}
          />
        </label>
        <label
          title="Upload 2 Images in One Row (Side-by-Side)"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#414854] hover:bg-[#E5E7EB]/70 hover:text-[#171717]"
        >
          <Columns2 className="h-4 w-4" />
          <input
            type="file"
            multiple
            accept="image/png,image/webp,image/jpeg,image/avif"
            className="sr-only"
            onChange={handleUploadTwoImages}
          />
        </label>
        <ToolbarButton
          title="Insert Link"
          active={editor.isActive("link")}
          onClick={handleInsertLink}
        >
          <Link2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Remove Link"
          disabled={!editor.isActive("link")}
          onClick={() => editor.chain().focus().unsetLink().run()}
        >
          <Link2Off className="h-4 w-4" />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          title="Undo (Ctrl+Z)"
          disabled={!editor.can().undo()}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Redo (Ctrl+Y)"
          disabled={!editor.can().redo()}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title={fullscreen ? "Exit Fullscreen" : "Fullscreen"}
          active={fullscreen}
          onClick={() => setFullscreen((f) => !f)}
        >
          {fullscreen ? (
            <Minimize2 className="h-4 w-4" />
          ) : (
            <Maximize2 className="h-4 w-4" />
          )}
        </ToolbarButton>
      </div>

      {/* Selected Image Alignment & Size Bar */}
      {editor.isActive("image") && (
        <div className="flex flex-wrap items-center gap-2 border-b border-[#980E16]/20 bg-[#FFF3F4] px-4 py-2 text-xs">
          <span className="font-semibold text-[#980E16]">Image Position:</span>
          {[
            { label: "Left (Text Right)", val: "left" },
            { label: "Center", val: "center" },
            { label: "Right (Text Left)", val: "right" },
            { label: "Full Width", val: "full" },
          ].map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() =>
                editor.chain().focus().updateAttributes("image", { align: opt.val }).run()
              }
              className={`cursor-pointer rounded px-2.5 py-1 font-semibold transition-colors ${
                editor.getAttributes("image").align === opt.val
                  ? "bg-[#980E16] text-white"
                  : "bg-white text-[#414854] hover:text-[#980E16]"
              }`}
            >
              {opt.label}
            </button>
          ))}
          <span className="ml-2 font-semibold text-[#980E16]">Size:</span>
          {["25%", "50%", "75%", "100%"].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() =>
                editor.chain().focus().updateAttributes("image", { width: w }).run()
              }
              className={`cursor-pointer rounded px-2 py-1 font-semibold transition-colors ${
                editor.getAttributes("image").width === w
                  ? "bg-[#980E16] text-white"
                  : "bg-white text-[#414854] hover:text-[#980E16]"
              }`}
            >
              {w}
            </button>
          ))}
        </div>
      )}

      {/* Continuous Writing Area */}
      <div
        className={`overflow-y-auto px-7 py-6 md:px-8 ${
          fullscreen ? "flex-1" : "min-h-[480px]"
        }`}
      >
        <EditorContent editor={editor} />
      </div>

      {/* Footer Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] bg-[#F8F9FA] px-5 py-2.5 text-xs text-[#6B7280]">
        <div className="flex items-center gap-4">
          <span>
            <strong className="text-[#172033]">{wordCount}</strong> words
          </span>
          <span>
            <strong className="text-[#172033]">{charCount}</strong> characters
          </span>
          <span>~{readTime} min read</span>
        </div>
        <span>WYSIWYG Rich Text Editor</span>
      </div>
    </div>
  );
}

export default BlogRichTextEditor;
