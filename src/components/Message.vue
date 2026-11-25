<script setup>
defineProps({
  color: {
    type: String,
    default: 'primary',
    validator: value => ['primary', 'link', 'info', 'success', 'warning', 'danger'].includes(value),
  },
  size: {
    type: String,
    default: 'normal',
    validator: value => ['small', 'normal', 'medium', 'large'].includes(value),
  },
})
</script>

<template>
  <article class="message" :class="[`is-${color}`, size !== 'normal' && `is-${size}`]">
    <div v-if="$slots.header" class="message-header">
      <slot name="header" />
    </div>
    <div class="message-body">
      <slot />
    </div>
  </article>
</template>
