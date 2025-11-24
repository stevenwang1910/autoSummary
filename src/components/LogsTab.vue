<template>
  <div class="logs-tab">
    <div class="tab-header">
      <h2>系统日志</h2>
      <button class="btn btn-secondary" @click="clearLogs">
        🗑️ 清空日志
      </button>
    </div>

    <div class="logs-container">
      <div 
        v-for="log in logs" 
        :key="log.id"
        class="log-item"
      >
        <span class="log-time">{{ log.time }}</span>
        <span class="log-message">{{ log.message }}</span>
      </div>

      <div v-if="logs.length === 0" class="empty-logs">
        <p>暂无日志记录</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, defineProps, defineEmits } from 'vue'

const props = defineProps({
  logs: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['clear-logs'])

// 清空日志
const clearLogs = () => {
  if (confirm('确定要清空所有日志吗？')) {
    localStorage.removeItem('smartHomeLogs')
    emit('clear-logs')
  }
}
</script>

<style scoped>
.logs-tab {
  width: 100%;
}

.tab-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}

.tab-header h2 {
  font-size: 2rem;
  color: #333;
  margin: 0;
}

.logs-container {
  max-height: 600px;
  overflow-y: auto;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  padding: 24px;
}

.log-item {
  background: #f9fafb;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 12px;
  font-size: 0.95rem;
  color: #6b7280;
  border-left: 3px solid #667eea;
  transition: all 0.2s;
}

.log-item:hover {
  background: #f3f4f6;
  transform: translateX(4px);
}

.log-time {
  color: #9ca3af;
  font-weight: 500;
  margin-right: 16px;
  font-family: 'Courier New', monospace;
}

.log-message {
  color: #374151;
  line-height: 1.5;
}

.empty-logs {
  text-align: center;
  padding: 60px 20px;
  color: #9ca3af;
}

.empty-logs p {
  font-size: 1.1rem;
  margin: 0;
}

/* 滚动条样式 */
.logs-container::-webkit-scrollbar {
  width: 8px;
}

.logs-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.logs-container::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.logs-container::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
