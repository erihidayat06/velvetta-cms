import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import 'vuetify/styles'

export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'dark',
    themes: {
      dark: {
        colors: {
          primary: '#8B5CF6',
          secondary: '#FFFFFF',
          accent: '#A78BFA',
          background: '#0D0D0D',
          surface: '#111827',
          'surface-variant': '#1F1F1F',
          error: '#EF4444',
          info: '#3B82F6',
          success: '#10B981',
          warning: '#F59E0B',
          'on-primary': '#FFFFFF',
          'on-surface': '#F5F5F5',
        },
      },
    },
  },
  defaults: {
    VCard: {
      elevation: 0,
      variant: 'flat',
    },
    VBtn: {
      elevation: 0,
      style: 'text-transform: none; font-weight: 500; letter-spacing: 0.5px;',
    },
    VTextField: {
      variant: 'outlined',
      density: 'comfortable',
    },
    VDataTable: {
      elevation: 0,
    },
  },
})

