<script setup>
import { useTemplateRef } from 'vue'
import { copyrightNotice } from '../../lib/reading.js'
import AppIcon from '../ui/AppIcon.vue'

defineProps({
  work: { type: Object, default: null },
})

const dialog = useTemplateRef('dialog')

function open() {
  dialog.value.showModal()
  dialog.value.scrollTop = 0
}

defineExpose({ open })
</script>

<template>
  <dialog ref="dialog" class="copyright-dialog" aria-labelledby="copyright-heading" @click.self="dialog.close()" @keydown.stop>
    <section>
      <button class="drawer-close" aria-label="关闭版权说明" autofocus @click="dialog.close()">
        <AppIcon name="close" />
      </button>
      <h2 id="copyright-heading">
        版权与使用说明
      </h2>
      <p class="copyright-purpose">
        本站仅供学习交流使用。
      </p>
      <div v-if="work" class="copyright-current">
        <h3>
          《{{ work.chineseTitle || work.title }}》
        </h3>
        <p>{{ copyrightNotice(work) || work.rights.text }}</p>
        <p v-if="work.rights.translation">
          {{ work.rights.translation }}
        </p>
      </div>
      <h3>
        作品与版本
      </h3>
      <p>
        作品版权归各自权利人所有。原作、译文、注释、整理本和录音的权利可能不同。各篇的底本与出处见「来源与版本」。
      </p>
      <h3>
        阅读与转载
      </h3>
      <p>
        本站提供可公开使用的文本。未确认转载授权的版本仅提供介绍、书目或外部链接。学习交流用途不代表已获转载许可，引用请注明作者与出处，转载或改编前请核对授权。
      </p>
      <p>
        如发现署名、版本或版权问题，请提供作品名、页面链接及相关依据，便于核实处理。
      </p>
      <a class="copyright-feedback" href="https://github.com/keryin-dev/wenlan-reader/issues/new" target="_blank" rel="noreferrer">
        反馈作品问题 ↗
      </a>
    </section>
  </dialog>
</template>
