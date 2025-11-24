<template>
  <div class="rules-tab">
    <div class="tab-header">
      <h2>规则引擎</h2>
      <button class="btn btn-primary" @click="showAddModal = true">
        ➕ 添加规则
      </button>
    </div>

    <div class="rules-list">
      <div 
        v-for="rule in rules" 
        :key="rule.id"
        class="card"
      >
        <div class="rule-header">
          <div class="rule-info">
            <h3>{{ rule.name }}</h3>
            <p class="rule-description">{{ rule.description || '无描述' }}</p>
          </div>
          <div class="rule-controls">
            <label class="switch">
              <input 
                type="checkbox" 
                :checked="rule.enabled"
                @change="toggleRule(rule)"
              >
              <span class="slider-switch"></span>
            </label>
            <button 
              class="btn btn-secondary btn-sm" 
              @click="showEditModal(rule)"
            >
              ✏️ 编辑
            </button>
            <button 
              class="btn btn-danger btn-sm" 
              @click="deleteRule(rule)"
            >
              🗑️ 删除
            </button>
          </div>
        </div>

        <div class="rule-content">
          <div class="rule-section">
            <h4>条件:</h4>
            <div class="conditions-list">
              <div 
                v-for="(condition, index) in rule.conditions" 
                :key="index"
                class="condition-item"
              >
                <span class="condition-text">
                  {{ getDeviceName(condition.deviceId) }} - 
                  {{ getConditionLabel(condition.type) }} 
                  {{ condition.operator }} 
                  {{ condition.value }}{{ getConditionUnit(condition.type) }}
                </span>
              </div>
            </div>
          </div>

          <div class="rule-section">
            <h4>动作:</h4>
            <div class="actions-list">
              <div 
                v-for="(action, index) in rule.actions" 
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

    <!-- 添加规则模态框 -->
    <div v-if="showAddModal" class="modal" @click.self="showAddModal = false">
      <div class="modal-content">
        <h3>添加规则</h3>
        <form @submit.prevent="addRule">
          <div class="form-group">
            <label class="form-label">规则名称</label>
            <input 
              type="text" 
              class="form-control" 
              v-model="newRule.name"
              required
            >
          </div>
          <div class="form-group">
            <label class="form-label">规则描述</label>
            <textarea 
              class="form-control" 
              v-model="newRule.description"
              rows="3"
            ></textarea>
          </div>

          <div class="form-section">
            <h4>条件设置</h4>
            <div 
              v-for="(condition, index) in newRule.conditions" 
              :key="index"
              class="condition-group"
            >
              <div class="form-row">
                <div class="form-group flex-1">
                  <label class="form-label">设备</label>
                  <select 
                    class="form-control" 
                    v-model="condition.deviceId"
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
                  <label class="form-label">条件类型</label>
                  <select 
                    class="form-control" 
                    v-model="condition.type"
                    required
                  >
                    <option value="">选择条件</option>
                    <option value="temperature">温度</option>
                    <option value="humidity">湿度</option>
                    <option value="status">状态</option>
                    <option value="brightness">亮度</option>
                    <option value="position">位置</option>
                  </select>
                </div>
                <div class="form-group flex-1">
                  <label class="form-label">运算符</label>
                  <select 
                    class="form-control" 
                    v-model="condition.operator"
                    required
                  >
                    <option value="">选择运算符</option>
                    <option value=">">大于</option>
                    <option value="<">小于</option>
                    <option value="=">等于</option>
                  </select>
                </div>
                <div class="form-group flex-1">
                  <label class="form-label">值</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    v-model="condition.value"
                    required
                  >
                </div>
                <button 
                  type="button" 
                  class="btn btn-danger btn-sm align-self-end"
                  @click="removeCondition(index)"
                >
                  删除
                </button>
              </div>
            </div>
            <button 
              type="button" 
              class="btn btn-secondary" 
              @click="addCondition"
            >
              ➕ 添加条件
            </button>
          </div>

          <div class="form-section">
            <h4>动作设置</h4>
            <div 
              v-for="(action, index) in newRule.actions" 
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

    <!-- 编辑规则模态框 -->
    <div v-if="showEditModalData" class="modal" @click.self="showEditModalData = null">
      <div class="modal-content">
        <h3>编辑规则</h3>
        <form @submit.prevent="updateRule(editingRule)">
          <div class="form-group">
            <label class="form-label">规则名称</label>
            <input 
              type="text" 
              class="form-control" 
              v-model="editingRule.name"
              required
            >
          </div>
          <div class="form-group">
            <label class="form-label">规则描述</label>
            <textarea 
              class="form-control" 
              v-model="editingRule.description"
              rows="3"
            ></textarea>
          </div>

          <div class="form-section">
            <h4>条件设置</h4>
            <div 
              v-for="(condition, index) in editingRule.conditions" 
              :key="index"
              class="condition-group"
            >
              <div class="form-row">
                <div class="form-group flex-1">
                  <label class="form-label">设备</label>
                  <select 
                    class="form-control" 
                    v-model="condition.deviceId"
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
                  <label class="form-label">条件类型</label>
                  <select 
                    class="form-control" 
                    v-model="condition.type"
                    required
                  >
                    <option value="">选择条件</option>
                    <option value="temperature">温度</option>
                    <option value="humidity">湿度</option>
                    <option value="status">状态</option>
                    <option value="brightness">亮度</option>
                    <option value="position">位置</option>
                  </select>
                </div>
                <div class="form-group flex-1">
                  <label class="form-label">运算符</label>
                  <select 
                    class="form-control" 
                    v-model="condition.operator"
                    required
                  >
                    <option value="">选择运算符</option>
                    <option value=">">大于</option>
                    <option value="<">小于</option>
                    <option value="=">等于</option>
                  </select>
                </div>
                <div class="form-group flex-1">
                  <label class="form-label">值</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    v-model="condition.value"
                    required
                  >
                </div>
                <button 
                  type="button" 
                  class="btn btn-danger btn-sm align-self-end"
                  @click="removeEditCondition(index)"
                >
                  删除
                </button>
              </div>
            </div>
            <button 
              type="button" 
              class="btn btn-secondary" 
              @click="addEditCondition"
            >
              ➕ 添加条件
            </button>
          </div>

          <div class="form-section">
            <h4>动作设置</h4>
            <div 
              v-for="(action, index) in editingRule.actions" 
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
import { ref } from 'vue'

const props = defineProps({
  rules: {
    type: Array,
    required: true
  },
  devices: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['update:rules', 'add-log'])

// 模态框状态
const showAddModal = ref(false)
const showEditModalData = ref(null)
const editingRule = ref(null)

// 新规则数据
const newRule = ref({
  name: '',
  description: '',
  enabled: true,
  conditions: [],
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

// 获取条件标签
const getConditionLabel = (type) => {
  const labels = {
    temperature: '温度',
    humidity: '湿度',
    status: '状态',
    brightness: '亮度',
    position: '位置'
  }
  return labels[type] || type
}

// 获取条件单位
const getConditionUnit = (type) => {
  const units = {
    temperature: '°C',
    humidity: '%',
    brightness: '%',
    position: '%'
  }
  return units[type] || ''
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

// 切换规则状态
const toggleRule = (rule) => {
  rule.enabled = !rule.enabled
  emit('update:rules', [...props.rules])
  emit('add-log', `${rule.name} 规则 ${rule.enabled ? '启用' : '禁用'}`)
}

// 显示编辑模态框
const showEditModal = (rule) => {
  editingRule.value = JSON.parse(JSON.stringify(rule))
  showEditModalData.value = true
}

// 删除规则
const deleteRule = (rule) => {
  if (confirm(`确定要删除规则 "${rule.name}" 吗？`)) {
    const updatedRules = props.rules.filter(r => r.id !== rule.id)
    emit('update:rules', updatedRules)
    emit('add-log', `删除规则: ${rule.name}`)
  }
}

// 添加条件
const addCondition = () => {
  newRule.value.conditions.push({
    deviceId: '',
    type: '',
    operator: '',
    value: ''
  })
}

// 删除条件
const removeCondition = (index) => {
  newRule.value.conditions.splice(index, 1)
}

// 添加动作
const addAction = () => {
  newRule.value.actions.push({
    deviceId: '',
    type: '',
    value: ''
  })
}

// 删除动作
const removeAction = (index) => {
  newRule.value.actions.splice(index, 1)
}

// 添加规则
const addRule = () => {
  if (newRule.value.conditions.length === 0) {
    alert('请至少添加一个条件')
    return
  }
  if (newRule.value.actions.length === 0) {
    alert('请至少添加一个动作')
    return
  }

  const newRuleObj = {
    id: `rule-${Date.now()}`,
    ...newRule.value,
    lastTriggeredAt: null
  }

  const updatedRules = [...props.rules, newRuleObj]
  emit('update:rules', updatedRules)
  emit('add-log', `添加规则: ${newRule.value.name}`)
  
  // 重置表单
  newRule.value = {
    name: '',
    description: '',
    enabled: true,
    conditions: [],
    actions: []
  }
  showAddModal.value = false
}

// 更新规则
const updateRule = (rule) => {
  if (rule.conditions.length === 0) {
    alert('请至少添加一个条件')
    return
  }
  if (rule.actions.length === 0) {
    alert('请至少添加一个动作')
    return
  }

  const updatedRules = props.rules.map(r => r.id === rule.id ? rule : r)
  emit('update:rules', updatedRules)
  emit('add-log', `更新规则: ${rule.name}`)
  showEditModalData.value = null
}

// 添加编辑条件
const addEditCondition = () => {
  editingRule.value.conditions.push({
    deviceId: '',
    type: '',
    operator: '',
    value: ''
  })
}

// 删除编辑条件
const removeEditCondition = (index) => {
  editingRule.value.conditions.splice(index, 1)
}

// 添加编辑动作
const addEditAction = () => {
  editingRule.value.actions.push({
    deviceId: '',
    type: '',
    value: ''
  })
}

// 删除编辑动作
const removeEditAction = (index) => {
  editingRule.value.actions.splice(index, 1)
}
</script>

<style scoped>
.rules-tab {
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

.rules-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.rule-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.rule-info h3 {
  font-size: 1.3rem;
  margin-bottom: 8px;
  color: #333;
}

.rule-description {
  color: #666;
  font-size: 0.9rem;
  margin: 0;
}

.rule-controls {
  display: flex;
  gap: 8px;
  align-items: center;
}

.rule-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  padding-top: 20px;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
}

.rule-section h4 {
  font-size: 1.1rem;
  margin-bottom: 16px;
  color: #333;
}

.conditions-list, .actions-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.condition-item, .action-item {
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

.condition-group, .action-group {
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
