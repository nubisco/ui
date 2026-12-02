<script setup lang="ts">
import { ref } from 'vue'

const filtersOpen = ref(false)
const owner = ref('')
const status = ref('open')
const statusOptions = [
  { value: 'open', label: 'Open' },
  { value: 'closed', label: 'Closed' },
  { value: 'all', label: 'All' },
]

const availableProps = [
  {
    label: 'Placement',
    name: 'placement',
    type: 'single',
    options: [
      { value: 'bottom', label: 'bottom' },
      { value: 'top', label: 'top' },
      { value: 'right', label: 'right' },
      { value: 'left', label: 'left' },
    ],
    placeholder: 'Preferred side of the trigger',
    default: 'bottom',
  },
  {
    label: 'Align',
    name: 'align',
    type: 'single',
    options: [
      { value: 'start', label: 'start' },
      { value: 'center', label: 'center' },
      { value: 'end', label: 'end' },
    ],
    placeholder: 'Alignment along the trigger',
    default: 'start',
  },
  {
    label: 'Caret',
    name: 'caret',
    type: 'boolean',
    placeholder: 'Draws a caret pointing at the trigger',
    default: false,
  },
  {
    label: 'Label',
    name: 'label',
    type: 'string',
    placeholder: 'Accessible name of the dialog',
    default: 'Rename',
  },
]
</script>
