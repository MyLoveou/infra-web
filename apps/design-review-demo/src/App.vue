<script setup lang="ts">
import { DesignReviewApp } from '@infra/design-review'

import { adapters } from './adapters'
import { catalog } from './catalog'
</script>

<template>
  <DesignReviewApp :catalog="catalog" :adapters="adapters" />
</template>
