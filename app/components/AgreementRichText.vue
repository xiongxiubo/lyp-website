<script setup lang="ts">
import type { AgreementContentNode } from "#shared/types/agreement";

defineProps<{
  nodes: AgreementContentNode[];
}>();
</script>

<template>
  <template v-for="(node, index) in nodes" :key="index">
    <template v-if="typeof node === 'string'">{{ node }}</template>
    <br v-else-if="node.tag === 'br'" />
    <component :is="node.tag" v-else :start="node.start">
      <AgreementRichText :nodes="node.children" />
    </component>
  </template>
</template>
