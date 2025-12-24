<template>
  <div class="wysiwyg-editor-wrapper">
    <div class="editor-toolbar" v-if="editor">
      <v-btn-toggle
        v-model="toolbarState"
        variant="text"
        density="compact"
        divided
        class="editor-toolbar-group"
      >
        <v-btn
          size="small"
          :class="{ 'v-btn--active': editor.isActive('bold') }"
          @click="editor.chain().focus().toggleBold().run()"
        >
          <v-icon size="small">mdi-format-bold</v-icon>
        </v-btn>
        <v-btn
          size="small"
          :class="{ 'v-btn--active': editor.isActive('italic') }"
          @click="editor.chain().focus().toggleItalic().run()"
        >
          <v-icon size="small">mdi-format-italic</v-icon>
        </v-btn>
        <v-btn
          size="small"
          :class="{ 'v-btn--active': editor.isActive('underline') }"
          @click="editor.chain().focus().toggleUnderline().run()"
        >
          <v-icon size="small">mdi-format-underline</v-icon>
        </v-btn>
        <v-btn
          size="small"
          :class="{ 'v-btn--active': editor.isActive('strike') }"
          @click="editor.chain().focus().toggleStrike().run()"
        >
          <v-icon size="small">mdi-format-strikethrough</v-icon>
        </v-btn>
      </v-btn-toggle>

      <v-divider vertical class="mx-2"></v-divider>

      <v-btn-toggle
        v-model="toolbarState"
        variant="text"
        density="compact"
        divided
        class="editor-toolbar-group"
      >
        <v-btn
          size="small"
          :class="{ 'v-btn--active': editor.isActive({ heading: { level: 1 } }) }"
          @click="editor.chain().focus().toggleHeading({ level: 1 }).run()"
        >
          <v-icon size="small">mdi-format-header-1</v-icon>
        </v-btn>
        <v-btn
          size="small"
          :class="{ 'v-btn--active': editor.isActive({ heading: { level: 2 } }) }"
          @click="editor.chain().focus().toggleHeading({ level: 2 }).run()"
        >
          <v-icon size="small">mdi-format-header-2</v-icon>
        </v-btn>
        <v-btn
          size="small"
          :class="{ 'v-btn--active': editor.isActive({ heading: { level: 3 } }) }"
          @click="editor.chain().focus().toggleHeading({ level: 3 }).run()"
        >
          <v-icon size="small">mdi-format-header-3</v-icon>
        </v-btn>
      </v-btn-toggle>

      <v-divider vertical class="mx-2"></v-divider>

      <v-btn-toggle
        v-model="toolbarState"
        variant="text"
        density="compact"
        divided
        class="editor-toolbar-group"
      >
        <v-btn
          size="small"
          :class="{ 'v-btn--active': editor.isActive('bulletList') }"
          @click="editor.chain().focus().toggleBulletList().run()"
        >
          <v-icon size="small">mdi-format-list-bulleted</v-icon>
        </v-btn>
        <v-btn
          size="small"
          :class="{ 'v-btn--active': editor.isActive('orderedList') }"
          @click="editor.chain().focus().toggleOrderedList().run()"
        >
          <v-icon size="small">mdi-format-list-numbered</v-icon>
        </v-btn>
        <v-btn
          size="small"
          :class="{ 'v-btn--active': editor.isActive('blockquote') }"
          @click="editor.chain().focus().toggleBlockquote().run()"
        >
          <v-icon size="small">mdi-format-quote-close</v-icon>
        </v-btn>
      </v-btn-toggle>

      <v-divider vertical class="mx-2"></v-divider>

      <v-btn-toggle
        v-model="toolbarState"
        variant="text"
        density="compact"
        divided
        class="editor-toolbar-group"
      >
        <v-btn
          size="small"
          :class="{ 'v-btn--active': editor.isActive('code') }"
          @click="editor.chain().focus().toggleCode().run()"
        >
          <v-icon size="small">mdi-code-tags</v-icon>
        </v-btn>
        <v-btn
          size="small"
          @click="editor.chain().focus().setHorizontalRule().run()"
        >
          <v-icon size="small">mdi-minus</v-icon>
        </v-btn>
        <v-btn
          size="small"
          @click="editor.chain().focus().undo().run()"
        >
          <v-icon size="small">mdi-undo</v-icon>
        </v-btn>
        <v-btn
          size="small"
          @click="editor.chain().focus().redo().run()"
        >
          <v-icon size="small">mdi-redo</v-icon>
        </v-btn>
      </v-btn-toggle>
    </div>

    <div class="editor-content" :class="{ 'has-error': error }">
      <EditorContent :editor="editor" />
    </div>
    
    <div v-if="error" class="editor-error">
      {{ error }}
    </div>
    
    <div v-if="hint" class="editor-hint">
      {{ hint }}
    </div>
  </div>
</template>

<script setup>
import { ref, onBeforeUnmount, watch } from 'vue'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Underline from '@tiptap/extension-underline'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  placeholder: {
    type: String,
    default: 'Start typing...'
  },
  hint: {
    type: String,
    default: ''
  },
  error: {
    type: String,
    default: ''
  },
  minHeight: {
    type: String,
    default: '200px'
  }
})

const emit = defineEmits(['update:modelValue'])

const toolbarState = ref(null)

const editor = useEditor({
  extensions: [
    StarterKit.configure({
      heading: {
        levels: [1, 2, 3]
      }
    }),
    Placeholder.configure({
      placeholder: props.placeholder
    }),
    Underline
  ],
  content: props.modelValue,
  editorProps: {
    attributes: {
      class: 'prose prose-invert max-w-none focus:outline-none'
    }
  },
  onUpdate: ({ editor }) => {
    emit('update:modelValue', editor.getHTML())
  }
})

// Watch for external changes to modelValue
watch(() => props.modelValue, (newValue) => {
  if (editor.value && editor.value.getHTML() !== newValue) {
    editor.value.commands.setContent(newValue || '', false)
  }
})

onBeforeUnmount(() => {
  editor.value?.destroy()
})
</script>

<style scoped>
.wysiwyg-editor-wrapper {
  width: 100%;
}

.editor-toolbar {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-bottom: none;
  border-radius: 12px 12px 0 0;
  gap: 4px;
  flex-wrap: wrap;
}

.editor-toolbar-group {
  background: transparent;
  border: none;
}

.editor-toolbar-group :deep(.v-btn) {
  color: rgba(255, 255, 255, 0.7);
  min-width: 36px;
  height: 32px;
  border-radius: 6px;
}

.editor-toolbar-group :deep(.v-btn:hover) {
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.9);
}

.editor-toolbar-group :deep(.v-btn--active) {
  background: rgba(139, 92, 246, 0.2);
  color: #8B5CF6;
}

.editor-content {
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 0 0 12px 12px;
  background: rgba(255, 255, 255, 0.03);
  min-height: v-bind(minHeight);
  transition: border-color 0.3s ease;
}

.editor-content.has-error {
  border-color: rgba(239, 68, 68, 0.5);
}

.editor-content :deep(.ProseMirror) {
  padding: 16px;
  min-height: v-bind(minHeight);
  outline: none;
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  line-height: 1.6;
}

.editor-content :deep(.ProseMirror p) {
  margin: 0.75em 0;
}

.editor-content :deep(.ProseMirror p.is-editor-empty:first-child::before) {
  content: attr(data-placeholder);
  float: left;
  color: rgba(255, 255, 255, 0.4);
  pointer-events: none;
  height: 0;
}

.editor-content :deep(.ProseMirror h1) {
  font-size: 2em;
  font-weight: 700;
  margin: 0.5em 0;
  color: rgba(255, 255, 255, 0.95);
}

.editor-content :deep(.ProseMirror h2) {
  font-size: 1.5em;
  font-weight: 600;
  margin: 0.6em 0;
  color: rgba(255, 255, 255, 0.95);
}

.editor-content :deep(.ProseMirror h3) {
  font-size: 1.25em;
  font-weight: 600;
  margin: 0.7em 0;
  color: rgba(255, 255, 255, 0.95);
}

.editor-content :deep(.ProseMirror ul),
.editor-content :deep(.ProseMirror ol) {
  padding-left: 1.5em;
  margin: 0.75em 0;
}

.editor-content :deep(.ProseMirror li) {
  margin: 0.25em 0;
}

.editor-content :deep(.ProseMirror blockquote) {
  border-left: 3px solid rgba(139, 92, 246, 0.5);
  padding-left: 1em;
  margin: 1em 0;
  color: rgba(255, 255, 255, 0.7);
  font-style: italic;
}

.editor-content :deep(.ProseMirror code) {
  background: rgba(139, 92, 246, 0.15);
  color: #A78BFA;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.9em;
  font-family: 'Courier New', monospace;
}

.editor-content :deep(.ProseMirror pre) {
  background: rgba(17, 24, 39, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 12px;
  margin: 1em 0;
  overflow-x: auto;
}

.editor-content :deep(.ProseMirror pre code) {
  background: transparent;
  color: rgba(255, 255, 255, 0.9);
  padding: 0;
}

.editor-content :deep(.ProseMirror hr) {
  border: none;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  margin: 1.5em 0;
}

.editor-content :deep(.ProseMirror strong) {
  font-weight: 600;
  color: rgba(255, 255, 255, 0.95);
}

.editor-content :deep(.ProseMirror em) {
  font-style: italic;
}

.editor-content :deep(.ProseMirror u) {
  text-decoration: underline;
}

.editor-content :deep(.ProseMirror s) {
  text-decoration: line-through;
}

.editor-error {
  font-size: 12px;
  color: rgba(239, 68, 68, 0.9);
  margin-top: 4px;
  padding-left: 4px;
}

.editor-hint {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  margin-top: 4px;
  padding-left: 4px;
}
</style>

<style>
/* Global editor label style */
.editor-label {
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 8px;
}
</style>

