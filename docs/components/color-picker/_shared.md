<script setup lang="ts">
import { ref } from 'vue'

const color = ref('#5c35c4')
const branded = ref('#214da6')

const swatches = ['#5c35c4', '#214da6', '#0f766e', '#b45309', '#b91c1c']

const availableProps = [
  {
    label: 'Label',
    name: 'label',
    type: 'string',
    default: 'Brand color',
    placeholder: 'The component label',
  },
  {
    label: 'Helper',
    name: 'helper',
    type: 'string',
    default: '',
    placeholder: 'A hint under the picker',
  },
  {
    label: 'Error',
    name: 'error',
    type: 'string',
    default: '',
    placeholder: 'An error under the picker',
  },
  {
    label: 'Disabled',
    name: 'disabled',
    type: 'boolean',
    default: false,
    placeholder: 'Turns every control off',
  },
]
</script>
