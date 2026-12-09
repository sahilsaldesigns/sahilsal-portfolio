import type { Collection, TinaField } from "tinacms";

// Shared by the hero carousel and in-block carousels
const carouselSlides: TinaField = {
  type: "object",
  name: "slides",
  label: "Carousel Slides",
  description: "Used when the type is Carousel",
  list: true,
  ui: {
    itemProps: (item) => {
      return { label: item?.alt || "Slide" };
    },
  },
  fields: [
    {
      type: "image",
      name: "image",
      label: "Desktop Image",
      required: true,
    },
    {
      type: "image",
      name: "mobileImage",
      label: "Mobile Image",
      description: "Optional — shown below 768px instead of the desktop image",
    },
    {
      type: "string",
      name: "alt",
      label: "Alt Text",
    },
  ],
};

const caseStudy: Collection = {
  name: "caseStudy",
  label: "Case Studies",
  path: "content/case-studies",
  format: "mdx",
  fields: [
    {
      type: "string",
      name: "title",
      label: "Title",
      required: true,
    },
    {
      type: "string",
      name: "description",
      label: "Description",
      required: true,
      ui: {
        component: "textarea",
      },
    },
    {
      type: "string",
      name: "tags",
      label: "Tags",
      list: true,
      ui: {
        component: "tags",
      },
    },
    {
      type: "object",
      name: "heroMedia",
      label: "Hero Media",
      fields: [
        {
          type: "string",
          name: "mediaType",
          label: "Media Type",
          options: ["image", "video", "carousel"],
          required: true,
        },
        {
          type: "image",
          name: "image",
          label: "Image",
        },
        {
          type: "string",
          name: "videoUrl",
          label: "Video URL",
        },
        {
          type: "image",
          name: "videoPoster",
          label: "Video Poster Image",
          description: "Thumbnail shown while the video loads",
        },
        carouselSlides,
      ],
    },
    {
      type: "object",
      name: "projectDetails",
      label: "Project Details",
      description: "Shown under the hero, e.g. Role - Branding & UI Design",
      list: true,
      ui: {
        itemProps: (item) => {
          return { label: item?.label || "Detail" };
        },
      },
      fields: [
        {
          type: "string",
          name: "label",
          label: "Label",
          required: true,
        },
        {
          type: "string",
          name: "value",
          label: "Value",
          required: true,
        },
      ],
    },
    {
      type: "object",
      name: "liveLink",
      label: "Live Link",
      description: "Optional link shown under the project details",
      fields: [
        {
          type: "string",
          name: "label",
          label: "Label",
        },
        {
          type: "string",
          name: "url",
          label: "URL",
        },
      ],
    },
    {
      type: "object",
      name: "contentBlocks",
      label: "Content Blocks",
      list: true,
      ui: {
        itemProps: (item) => {
          return { label: item?.title || "Content Block" };
        },
      },
      fields: [
        {
          type: "boolean",
          name: "showDivider",
          label: "Show Divider",
          description: "Show a horizontal rule above this block",
        },
        {
          type: "image",
          name: "icon",
          label: "Icon Image",
          description: "Upload a custom icon (recommended size: 48x48px or 64x64px)",
        },
        {
          type: "string",
          name: "title",
          label: "Block Title",
          required: false,
        },
        {
          type: "rich-text",
          name: "content",
          label: "Content",
          required: true,
        },
        {
          type: "object",
          name: "media",
          label: "Media (Images/Videos)",
          list: true,
          fields: [
            {
              type: "string",
              name: "type",
              label: "Type",
              options: ["image", "video", "carousel"],
              required: true,
            },
            {
              type: "image",
              name: "image",
              label: "Image",
            },
            {
              type: "image",
              name: "mobileImage",
              label: "Mobile Image",
              description: "Optional — shown below 768px instead of the image",
            },
            {
              type: "string",
              name: "videoUrl",
              label: "Video URL",
            },
            {
              type: "image",
              name: "videoPoster",
              label: "Video Poster Image",
              description: "Thumbnail shown while the video loads",
            },
            {
              type: "string",
              name: "caption",
              label: "Caption",
              description: "Text displayed above the image",
              ui: {
                component: "textarea",
              },
            },
            {
              type: "string",
              name: "captionNote",
              label: "Caption Note",
              description: "Small text on the right side of the caption bar",
            },
            {
              type: "string",
              name: "alt",
              label: "Alt Text",
            },
            carouselSlides,
            {
              type: "string",
              name: "layout",
              label: "Layout",
              options: [
                { value: "full", label: "Full Width" },
                { value: "half", label: "Half Width" },
                { value: "third", label: "Third Width" },
              ],
            },
          ],
        },
      ],
    },
  ],
};

export default caseStudy;