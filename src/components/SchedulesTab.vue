<template>
  <div class="schedules-tab">
    <div class="tab-header">
      <h2>动作调度</h2>
      <button class="btn btn-primary" @click="showAddModal = true">
        ➕ 添加调度
      </button>
    </div>

    <div class="schedules-list">
      <div 
        v-for="schedule in schedules" 
        :key="schedule.id"
        class="card"
      >
        <div class="schedule-header">
          <div class="schedule-info">
            <h3>{{ schedule.name }}</h3>
            <p class="schedule-description">{{ schedule.description || '无描述' }}</p>
          </div>
          <div class="schedule-controls">
            <label class="switch">
              <input 
                type="checkbox" 
                :checked="schedule.enabled"
                @change="toggleSchedule(schedule)"
              >
              <span class="slider-switch"></span>
            </label>
            <button 
              class="btn btn-secondary btn-sm" 
              @click="showEditModal(schedule)"
            >
              ✏️ 编辑
            </button>
            <button 
              class="btn btn-danger btn-sm" 
              @click="deleteSchedule(schedule)"
            >
              🗑️ 删除
            </button>
          </div>
        </div>

        <div class="schedule-content">
          <div class="schedule-section">
            <h4>调度时间:</h4>
            <div class="schedule-time">
              <span class="time-type">{{ getScheduleTypeLabel(schedule.type) }}</span>
              <span class="time-value">
                {{ formatTime(schedule.time) }}
                <span v-if="schedule.interval" class="interval">每 {{ schedule.interval }} 分钟</span>
              </span>
            </div>
          </div>

          <div class="schedule-section">
            <h4>动作:</h4>
            <div class="actions-list">
              <div 
                v-for="(action, index) in schedule.actions" 
                :key="index"
                class="action-item"
              >
                <span class="action-text">
                  {{ getDeviceName(action.deviceId) }} - 
                  {{ getActionLabel(action.type) }}
                  {{ action.value ? `: ${action.value}${getActionUnit(action.type)}` : '' }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加调度模态框 -->
    <div v-if="showAddModal" class="modal" @click.self="showAddModal = false">
      <div class="modal-content">
        <h3>添加调度</h3>
        <form @submit.prevent="addSchedule">
          <div class="form-group">
            <label class="form-label">调度名称</label>
            <input 
              type="text" 
              class="form-control" 
              v-model="newSchedule.name"
              required
            >
          </div>
          <div class="form-group">
            <label class="form-label">调度描述</label>
            <textarea 
              class="form-control" 
              v-model="newSchedule.description"
              rows="3"
            ></textarea>
          </div>

          <div class="form-group">
            <label class="form-label">调度类型</label>
            <select 
              class="form-control" 
              v-model="newSchedule.type"
              required
              @change="updateTimeFormat"
            >
              <option value="">选择调度类型</option>
              <option value="once">一次性</option>
              <option value="daily">每日</option>
              <option value="weekly">每周</option>
              <option value="custom">自定义周期</option>
            </select>
          </div>

          <div class="form-group" v-if="newSchedule.type">
            <label class="form-label">
              {{ newSchedule.type === 'once' ? '执行时间' : newSchedule.type === 'custom' ? '起始时间' : '每天时间' }}
            </label>
            <input 
              type="datetime-local" 
              class="form-control" 
              v-model="newSchedule.time"
              required
            >
          </div>

          <div class="form-group" v-if="newSchedule.type === 'custom'">
            <label class="form-label">执行间隔（分钟）</label>
            <input 
              type="number" 
              class="form-control" 
              v-model="newSchedule.interval"
              min="1"
              required
            >
          </div>

          <div class="form-section">
            <h4>动作设置</h4>
            <div 
              v-for="(action, index) in newSchedule.actions" 
              :key="index"
              class="action-group"
            >
              <div class="form-row">
                <div class="form-group flex-1">
                  <label class="form-label">设备</label>
                  <select 
                    class="form-control" 
                    v-model="action.deviceId"
                    required
                  >
                    <option value="">选择设备</option>
                    <option 
                      v-for="device in devices" 
                      :key="device.id"
                      :value="device.id"
                    >
                      {{ device.name }} ({{ getDeviceTypeLabel(device.type) }})
                    </option>
                  </select>
                </div>
                <div class="form-group flex-1">
                  <label class="form-label">动作类型</label>
                  <select 
                    class="form-control" 
                    v-model="action.type"
                    required
                  >
                    <option value="">选择动作</option>
                    <option value="toggle">开关切换</option>
                    <option value="setTemperature">设置温度</option>
                    <option value="setBrightness">设置亮度</option>
                    <option value="setPosition">设置位置</option>
                    <option value="setMode">设置模式</option>
                  </select>
                </div>
                <div class="form-group flex-1" v-if="action.type !== 'toggle'">
                  <label class="form-label">值</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    v-model="action.value"
                    required
                  >
                </div>
                <button 
                  type="button" 
                  class="btn btn-danger btn-sm align-self-end"
                  @click="removeAction(index)"
                >
                  删除
                </button>
              </div>
            </div>
            <button 
              type="button" 
              class="btn btn-secondary" 
              @click="addAction"
            >
              ➕ 添加动作
            </button>
          </div>

          <div class="form-actions">
            <button type="button" class="btn btn-secondary" @click="showAddModal = false">取消</button>
            <button type="submit" class="btn btn-primary">添加</button>
          </div>
        </form>
      </div>
    </div>

    <!-- 编辑调度模态框 -->
    <div v-if="showEditModalData" class="modal" @click.self="showEditModalData = null">
      <div class="modal-content">
        <h3>编辑调度</h3>
        <form @submit.prevent="updateSchedule(editingSchedule)">
          <div class="form-group">
            <label class="form-label">调度名称</label>
            <input 
              type="text" 
              class="form-control" 
              v-model="editingSchedule.name"
              required
            >
          </div>
          <div class="form-group">
            <label class="form-label">调度描述</label>
            <textarea 
              class="form-control" 
              v-model="editingSchedule.description"
              rows="3"
            ></textarea>
          </div>

          <div class="form-group">
            <label class="form-label">调度类型</label>
            <select 
              class="form-control" 
              v-model="editingSchedule.type"
              required
              @change="updateEditTimeFormat"
            >
              <option value="">选择调度类型</option>
              <option value="once">一次性</option>
              <option value="daily">每日</option>
              <option value="weekly">每周</option>
              <option value="custom">自定义周期</option>
            </select>
          </div>

          <div class="form-group" v-if="editingSchedule.type">
            <label class="form-label">
              {{ editingSchedule.type === 'once' ? '执行时间' : editingSchedule.type === 'custom' ? '起始时间' : '每天时间' }}
            </label>
            <input 
              type="datetime-local" 
              class="form-control" 
              v-model="editingSchedule.time"
              required
            >
          </div>

          <div class="form-group" v-if="editingSchedule.type === 'custom'">
            <label class="form-label">执行间隔（分钟）</label>
            <input 
              type="number" 
              class="form-control" 
              v-model="editingSchedule.interval"
              min="1"
              required
            >
          </div>

          <div class="form-section">
            <h4>动作设置</h4>
            <div 
              v-for="(action, index) in editingSchedule.actions" 
              :key="index"
              class="action-group"
            >
              <div class="form-row">
                <div class="form-group flex-1">
                  <label class="form-label">设备</label>
                  <select 
                    class="form-control" 
                    v-model="action.deviceId"
                    required
                  >
                    <option value="">选择设备</option>
                    <option 
                      v-for="device in devices" 
                      :key="device.id"
                      :value="device.id"
                    >
                      {{ device.name }} ({{ getDeviceTypeLabel(device.type) }})
                    </option>
                  </select>
                </div>
                <div class="form-group flex-1">
                  <label class="form-label">动作类型</label>
                  <select 
                    class="form-control" 
                    v-model="action.type"
                    required
                  >
                    <option value="">选择动作</option>
                    <option value="toggle">开关切换</option>
                    <option value="setTemperature">设置温度</option>
                    <option value="setBrightness">设置亮度</option>
                    <option value="setPosition">设置位置</option>
                    <option value="setMode">设置模式</option>
                  </select>
                </div>
                <div class="form-group flex-1" v-if="action.type !== 'toggle'">
                  <label class="form-label">值</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    v-model="action.value"
                    required
                  >
                </div>
                <button 
                  type="button" 
                  class="btn btn-danger btn-sm align-self-end"
                  @click="removeEditAction(index)"
                >
                  删除
                </button>
              </div>
            </div>
            <button 
              type="button" 
              class="btn btn-secondary" 
              @click="addEditAction"
            >
              ➕ 添加动作
            </button>
          </div>

          <div class="form-actions">
            <button type="button" class="btn btn-secondary" @click="showEditModalData = null">取消</button>
            <button type="submit" class="btn btn-primary">保存</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { DateTime } from 'luxon'

const props = defineProps({
  schedules: {
    type: Array,
    required: true
  },
  devices: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['update:schedules', 'add-log'])

// 模态框状态
const showAddModal = ref(false)
const showEditModalData = ref(null)
const editingSchedule = ref(null)

// 新调度数据
const newSchedule = ref({
  name: '',
  description: '',
  enabled: true,
  type: '',
  time: '',
  interval: null,
  actions: []
})

// 获取设备名称
const getDeviceName = (deviceId) => {
  const device = props.devices.find(d => d.id === deviceId)
  return device ? device.name : '未知设备'
}

// 获取设备类型标签
const getDeviceTypeLabel = (type) => {
  const labels = {
    airConditioner: '空调',
    light: '灯光',
    curtain: '窗帘',
    temperatureSensor: '温度传感器',
    humiditySensor: '湿度传感器'
  }
  return labels[type] || type
}

// 获取调度类型标签
const getScheduleTypeLabel = (type) => {
  const labels = {
    once: '一次性',
    daily: '每日',
    weekly: '每周',
    custom: '自定义周期'
  }
  return labels[type] || type
}

// 获取动作标签
const getActionLabel = (type) => {
  const labels = {
    toggle: '开关切换',
    setTemperature: '设置温度',
    setBrightness: '设置亮度',
    setPosition: '设置位置',
    setMode: '设置模式'
  }
  return labels[type] || type
}

// 获取动作单位
const getActionUnit = (type) => {
  const units = {
    setTemperature: '°C',
    setBrightness: '%',
    setPosition: '%'
  }
  return units[type] || ''
}

// 格式化时间
const formatTime = (time) => {
  if (!time) return ''
  const dt = DateTime.fromISO(time)
  return dt.toFormat('yyyy-MM-dd HH:mm')
}

// 更新时间格式
const updateTimeFormat = () => {
  if (newSchedule.value.type === 'once') {
    newSchedule.value.time = DateTime.now().plus({ minutes: 5 }).toFormat('yyyy-MM-dd\'T\'HH:mm')
  } else if (newSchedule.value.type === 'daily') {
    newSchedule.value.time = DateTime.now().set({ hour: 20, minute: 0 }).toFormat('yyyy-MM-dd\'T\'HH:mm')
  } else if (newSchedule.value.type === 'weekly') {
    newSchedule.value.time = DateTime.now().plus({ days: (7 - DateTime.now().weekday) % 7 }).set({ hour: 20, minute: 0 }).toFormat('yyyy-MM-dd\'T\'HH:mm')
  } else if (newSchedule.value.type === 'custom') {
    newSchedule.value.time = DateTime.now().toFormat('yyyy-MM-dd\'T\'HH:mm')
    newSchedule.value.interval = 60
  }
}

// 更新编辑时间格式
const updateEditTimeFormat = () => {
  if (editingSchedule.value.type === 'once' && !editingSchedule.value.time) {
    editingSchedule.value.time = DateTime.now().plus({ minutes: 5 }).toFormat('yyyy-MM-dd\'T\'HH:mm')
  } else if (editingSchedule.value.type === 'daily' && !editingSchedule.value.time) {
    editingSchedule.value.time = DateTime.now().set({ hour: 20, minute: 0 }).toFormat('yyyy-MM-dd\'T\'HH:mm')
  } else if (editingSchedule.value.type === 'weekly' && !editingSchedule.value.time) {
    editingSchedule.value.time = DateTime.now().plus({ days: (7 - DateTime.now().weekday) % 7 }).set({ hour: 20, minute: 0 }).toFormat('yyyy-MM-dd\'T\'HH:mm')
  } else if (editingSchedule.value.type === 'custom') {
    if (!editingSchedule.value.time) {
      editingSchedule.value.time = DateTime.now().toFormat('yyyy-MM-dd\'T\'HH:mm')
    }
    if (!editingSchedule.value.interval) {
      editingSchedule.value.interval = 60
    }
  }
}

// 切换调度状态
const toggleSchedule = (schedule) => {
  schedule.enabled = !schedule.enabled
  emit('update:schedules', [...props.schedules])
  emit('add-log', `${schedule.name} 调度 ${schedule.enabled ? '启用' : '禁用'}`)
}

// 显示编辑模态框
const showEditModal = (schedule) => {
  editingSchedule.value = JSON.parse(JSON.stringify(schedule))
  showEditModalData.value = true
}

// 删除调度
const deleteSchedule = (schedule) => {
  if (confirm(`确定要删除调度 "${schedule.name}" 吗？`)) {
    const updatedSchedules = props.schedules.filter(s => s.id !== schedule.id)
    emit('update:schedules', updatedSchedules)
    emit('add-log', `删除调度: ${schedule.name}`)
  }
}

// 添加动作
const addAction = () => {
  newSchedule.value.actions.push({
    deviceId: '',
    type: '',
    value: ''
  })
}

// 删除动作
const removeAction = (index) => {
  newSchedule.value.actions.splice(index, 1)
}

// 添加调度
const addSchedule = () => {
  if (newSchedule.value.actions.length === 0) {
    alert('请至少添加一个动作')
    return
  }

  const newScheduleObj = {
    id: `schedule-${Date.now()}`,
    ...newSchedule.value,
    lastExecutedAt: null
  }

  const updatedSchedules = [...props.schedules, newScheduleObj]
  emit('update:schedules', updatedSchedules)
  emit('add-log', `添加调度: ${newSchedule.value.name}`)
  
  // 重置表单
  newSchedule.value = {
    name: '',
    description: '',
    enabled: true,
    type: '',
    time: '',
    interval: null,
    actions: []
  }
  showAddModal.value = false
}

// 更新调度
const updateSchedule = (schedule) => {
  if (schedule.actions.length === 0) {
    alert('请至少添加一个动作')
    return
  }

  const updatedSchedules = props.schedules.map(s => s.id === schedule.id ? schedule : s)
  emit('update:schedules', updatedSchedules)
  emit('add-log', `更新调度: ${schedule.name}`)
  showEditModalData.value = null
}

// 添加编辑动作
const addEditAction = () => {
  editingSchedule.value.actions.push({
    deviceId: '',
    type: '',
    value: ''
  })
}

// 删除编辑动作
const removeEditAction = (index) => {
  editingSchedule.value.actions.splice(index, 1)
}

// 初始化
onMounted(() => {
  // 设置默认时间格式
  updateTimeFormat()
})
</script>

<style scoped>
.schedules-tab {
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

.schedules-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.schedule-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.schedule-info h3 {
  font-size: 1.3rem;
  margin-bottom: 8px;
  color: #333;
}

.schedule-description {
  color: #666;
  font-size: 0.9rem;
  margin: 0;
}

.schedule-controls {
  display: flex;
  gap: 8px;
  align-items: center;
}

.schedule-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  padding-top: 20px;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
}

.schedule-section h4 {
  font-size: 1.1rem;
  margin-bottom: 16px;
  color: #333;
}

.schedule-time {
  background: #f9fafb;
  padding: 12px;
  border-radius: 8px;
  font-size: 0.9rem;
  border-left: 3px solid #667eea;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.time-type {
  font-weight: 600;
  color: #667eea;
}

.time-value {
  color: #333;
}

.interval {
  color: #666;
  font-size: 0.8rem;
  margin-left: 8px;
}

.actions-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.action-item {
  background: #f9fafb;
  padding: 12px;
  border-radius: 8px;
  font-size: 0.9rem;
  border-left: 3px solid #667eea;
}

.form-section {
  margin: 32px 0;
  padding: 20px;
  background: #f9fafb;
  border-radius: 8px;
}

.form-section h4 {
  margin-bottom: 20px;
  color: #333;
}

.action-group {
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
}

.form-row {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.flex-1 {
  flex: 1;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 0.8rem;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 32px;
}
</style>
