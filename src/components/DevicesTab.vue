<template>
  <div class="devices-tab">
    <div class="tab-header">
      <h2>设备管理</h2>
      <button class="btn btn-primary" @click="showAddModal = true">
        ➕ 添加设备
      </button>
    </div>

    <div class="grid grid-3">
      <div 
        v-for="device in devices" 
        :key="device.id"
        class="device-card"
      >
        <div class="device-header">
          <div class="device-info">
            <h3>{{ device.name }}</h3>
            <span class="device-type">{{ getDeviceTypeLabel(device.type) }}</span>
            <span class="device-location">{{ device.location }}</span>
          </div>
          <span class="device-status" :class="`status-${device.status}`">
            {{ device.status === 'on' ? '开启' : '关闭' }}
          </span>
        </div>

        <div class="device-controls">
          <!-- 空调控制 -->
          <div v-if="device.type === 'airConditioner'" class="control-group">
            <div class="control-row">
              <label>温度:</label>
              <span>{{ device.temperature }}°C</span>
            </div>
            <input 
              type="range" 
              class="slider" 
              min="16" 
              max="30" 
              v-model="device.temperature"
              @input="updateDevice(device)"
            >
            <div class="control-row">
              <label>模式:</label>
              <select v-model="device.mode" @change="updateDevice(device)">
                <option value="cool">制冷</option>
                <option value="heat">制热</option>
                <option value="auto">自动</option>
              </select>
            </div>
          </div>

          <!-- 灯光控制 -->
          <div v-if="device.type === 'light'" class="control-group">
            <div class="control-row">
              <label>亮度:</label>
              <span>{{ device.brightness }}%</span>
            </div>
            <input 
              type="range" 
              class="slider" 
              min="0" 
              max="100" 
              v-model="device.brightness"
              @input="updateDevice(device)"
            >
            <div class="control-row">
              <label>颜色:</label>
              <input 
                type="color" 
                v-model="device.color"
                @input="updateDevice(device)"
              >
            </div>
          </div>

          <!-- 窗帘控制 -->
          <div v-if="device.type === 'curtain'" class="control-group">
            <div class="control-row">
              <label>位置:</label>
              <span>{{ device.position }}%</span>
            </div>
            <input 
              type="range" 
              class="slider" 
              min="0" 
              max="100" 
              v-model="device.position"
              @input="updateDevice(device)"
            >
          </div>

          <!-- 温度传感器 -->
          <div v-if="device.type === 'temperatureSensor'" class="control-group">
            <div class="sensor-value">
              <span class="sensor-label">温度:</span>
              <span class="sensor-data">{{ device.temperature }}°C</span>
            </div>
          </div>

          <!-- 湿度传感器 -->
          <div v-if="device.type === 'humiditySensor'" class="control-group">
            <div class="sensor-value">
              <span class="sensor-label">湿度:</span>
              <span class="sensor-data">{{ device.humidity }}%</span>
            </div>
          </div>

          <!-- 通用控制 -->
          <div class="control-actions">
            <label class="switch">
              <input 
                type="checkbox" 
                :checked="device.status === 'on'"
                @change="toggleDevice(device)"
              >
              <span class="slider-switch"></span>
            </label>
            <button 
              class="btn btn-secondary btn-sm" 
              @click="showEditModal(device)"
            >
              ✏️ 编辑
            </button>
            <button 
              class="btn btn-danger btn-sm" 
              @click="deleteDevice(device)"
            >
              🗑️ 删除
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加设备模态框 -->
    <div v-if="showAddModal" class="modal" @click.self="showAddModal = false">
      <div class="modal-content">
        <h3>添加设备</h3>
        <form @submit.prevent="addDevice">
          <div class="form-group">
            <label class="form-label">设备名称</label>
            <input 
              type="text" 
              class="form-control" 
              v-model="newDevice.name"
              required
            >
          </div>
          <div class="form-group">
            <label class="form-label">设备类型</label>
            <select 
              class="form-control" 
              v-model="newDevice.type"
              required
            >
              <option value="">请选择设备类型</option>
              <option value="airConditioner">空调</option>
              <option value="light">灯光</option>
              <option value="curtain">窗帘</option>
              <option value="temperatureSensor">温度传感器</option>
              <option value="humiditySensor">湿度传感器</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">位置</label>
            <input 
              type="text" 
              class="form-control" 
              v-model="newDevice.location"
              required
            >
          </div>
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" @click="showAddModal = false">取消</button>
            <button type="submit" class="btn btn-primary">添加</button>
          </div>
        </form>
      </div>
    </div>

    <!-- 编辑设备模态框 -->
    <div v-if="showEditModalData" class="modal" @click.self="showEditModalData = null">
      <div class="modal-content">
        <h3>编辑设备</h3>
        <form @submit.prevent="updateDevice(editingDevice)">
          <div class="form-group">
            <label class="form-label">设备名称</label>
            <input 
              type="text" 
              class="form-control" 
              v-model="editingDevice.name"
              required
            >
          </div>
          <div class="form-group">
            <label class="form-label">设备类型</label>
            <input 
              type="text" 
              class="form-control" 
              :value="getDeviceTypeLabel(editingDevice.type)"
              disabled
            >
          </div>
          <div class="form-group">
            <label class="form-label">位置</label>
            <input 
              type="text" 
              class="form-control" 
              v-model="editingDevice.location"
              required
            >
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
import { ref, computed } from 'vue'

const props = defineProps({
  devices: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['update:devices', 'add-log'])

// 模态框状态
const showAddModal = ref(false)
const showEditModalData = ref(null)
const editingDevice = ref(null)

// 新设备数据
const newDevice = ref({
  name: '',
  type: '',
  location: ''
})

// 设备类型标签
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

// 切换设备状态
const toggleDevice = (device) => {
  device.status = device.status === 'on' ? 'off' : 'on'
  updateDevice(device)
  emit('add-log', `${device.name} ${device.status === 'on' ? '开启' : '关闭'}`)
}

// 更新设备
const updateDevice = (device) => {
  emit('update:devices', [...props.devices])
}

// 显示编辑模态框
const showEditModal = (device) => {
  editingDevice.value = JSON.parse(JSON.stringify(device))
  showEditModalData.value = true
}

// 删除设备
const deleteDevice = (device) => {
  if (confirm(`确定要删除设备 "${device.name}" 吗？`)) {
    const updatedDevices = props.devices.filter(d => d.id !== device.id)
    emit('update:devices', updatedDevices)
    emit('add-log', `删除设备: ${device.name}`)
  }
}

// 添加设备
const addDevice = () => {
  const deviceTypes = {
    airConditioner: { status: 'off', temperature: 24, mode: 'cool' },
    light: { status: 'off', brightness: 75, color: '#ffffff' },
    curtain: { status: 'closed', position: 0 },
    temperatureSensor: { status: 'on', temperature: 25 },
    humiditySensor: { status: 'on', humidity: 65 }
  }

  const newDeviceObj = {
    id: `device-${Date.now()}`,
    ...newDevice.value,
    ...deviceTypes[newDevice.value.type]
  }

  const updatedDevices = [...props.devices, newDeviceObj]
  emit('update:devices', updatedDevices)
  emit('add-log', `添加设备: ${newDevice.value.name}`)
  
  // 重置表单
  newDevice.value = {
    name: '',
    type: '',
    location: ''
  }
  showAddModal.value = false
}
</script>

<style scoped>
.devices-tab {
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

.device-card {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 24px;
  border-radius: 12px;
  border-left: 4px solid #667eea;
  transition: all 0.3s;
  min-height: 280px;
  display: flex;
  flex-direction: column;
}

.device-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.device-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.device-info h3 {
  font-size: 1.3rem;
  margin-bottom: 8px;
  color: #333;
}

.device-type {
  display: block;
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 4px;
}

.device-location {
  display: block;
  font-size: 0.8rem;
  color: #999;
}

.control-group {
  margin-bottom: 20px;
  flex: 1;
}

.control-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 0.9rem;
  color: #555;
}

.sensor-value {
  text-align: center;
  padding: 20px 0;
}

.sensor-label {
  display: block;
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 8px;
}

.sensor-data {
  font-size: 2rem;
  font-weight: 700;
  color: #667eea;
}

.control-actions {
  display: flex;
  gap: 8px;
  justify-content: center;
  align-items: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
}

.btn-sm {
  padding: 6px 12px;
  font-size: 0.8rem;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
}
</style>
