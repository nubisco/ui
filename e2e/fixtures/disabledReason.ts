/**
 * Every way a button can be given a reason for being disabled, mounted on a
 * blank part of a documentation page. The docs dev server compiles this file,
 * so the components under test are the ones in `src/`.
 */
import { createApp, h, ref } from 'vue'
import NbActionGroup from '../../src/components/ActionGroup.vue'
import NbButton from '../../src/components/Button.vue'
import NbModal from '../../src/components/Modal.vue'
import NbPopover from '../../src/components/Popover.vue'

/** How often each button has reported a click. */
const clicks: Record<string, number> = {}
const count = (id: string) => () => {
  clicks[id] = (clicks[id] ?? 0) + 1
}

const reason = (id: string) => `Reason for ${id}`

const button = (id: string, props: object, label?: string) =>
  h(
    'div',
    { 'data-case': id },
    h(
      NbButton,
      {
        disabled: true,
        disabledReason: reason(id),
        onClick: count(id),
        ...props,
      },
      label === undefined ? undefined : () => label,
    ),
  )

const action = (id: string, extra: object) =>
  h(
    'div',
    { 'data-case': id },
    h(NbActionGroup, {
      items: [
        {
          id,
          label: id,
          disabled: true,
          disabledReason: reason(id),
          onSelect: count(id),
          ...extra,
        },
      ],
    }),
  )

const Page = {
  setup() {
    return () => [
      // Something to tab from, and somewhere to tap that is not a button.
      h('button', { type: 'button', id: 'before' }, 'Before'),
      button('text', {}, 'Produce'),
      button('tertiary', { variant: 'tertiary', icon: 'lightning' }, 'Produce'),
      button('ghost-icon', {
        variant: 'ghost',
        size: 'xs',
        icon: 'check-circle',
        label: 'Mark ready',
      }),
      button('link', { href: '#elsewhere' }, 'Open'),
      action('group-text', {}),
      action('group-icon', { icon: 'trash', iconOnly: true }),
      button('plain', { disabledReason: undefined }, 'No reason'),
      h('div', { id: 'elsewhere', style: 'height: 80px' }, 'Elsewhere'),
    ]
  },
}

const Dialog = {
  setup() {
    const open = ref(true)
    return () =>
      h(
        NbModal,
        { open: open.value, title: 'Piece', onClose: () => {} },
        {
          default: () => h('p', { id: 'elsewhere' }, 'Body'),
          footer: () => [
            h(NbButton, { variant: 'ghost' }, () => 'Close'),
            h(
              'span',
              { style: 'display: contents', 'data-case': 'modal' },
              h(
                NbButton,
                {
                  variant: 'tertiary',
                  icon: 'lightning',
                  disabled: true,
                  disabledReason: reason('modal'),
                  onClick: count('modal'),
                },
                () => 'Produce',
              ),
            ),
          ],
        },
      )
  },
}

const Sheet = {
  setup() {
    return () =>
      h(
        NbPopover,
        { label: 'Options' },
        {
          trigger: ({ props }: { props: object }) =>
            h(NbButton, props, () => 'Options'),
          default: () => [
            h('input', { 'aria-label': 'Name' }),
            button('popover', {}, 'Apply'),
          ],
        },
      )
  },
}

const VIEWS = { page: Page, modal: Dialog, popover: Sheet }

export function mount(which: keyof typeof VIEWS) {
  // The documentation page only lends its stylesheets.
  document.getElementById('app')!.style.display = 'none'
  const root = document.createElement('div')
  root.style.cssText =
    'display: flex; flex-direction: column; align-items: flex-start; gap: 24px; padding: 80px 24px'
  document.body.appendChild(root)
  createApp(VIEWS[which]).mount(root)
  ;(window as unknown as { clicks: object }).clicks = clicks
}
