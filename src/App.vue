<template>
  <div class="app-container">
    <header class="app-header">
      <h1>🏠 智能家庭系统</h1>
      <p class="header-subtitle">让生活更智能，更便捷</p>
    </header>

    <main class="app-main">
      <div class="tabs">
        <button 
          class="tab" 
          :class="{ active: activeTab === 'devices' }"
          @click="activeTab = 'devices'"
        >
          📱 设备管理
        </button>
        <button 
          class="tab" 
          :class="{ active: activeTab === 'rules' }"
          @click="activeTab = 'rules'"
        >
          ⚙️ 规则引擎
        </button>
        <button 
          class="tab" 
          :class="{ active: activeTab === 'schedules' }"
          @click="activeTab = 'schedules'"
        >
          ⏰ 动作调度
        </button>
        <button 
          class="tab" 
          :class="{ active: activeTab === 'logs' }"
          @click="activeTab = 'logs'"
        >
          📋 系统日志
        </button>
      </div>

      <div class="tab-content">
        <DevicesTab 
          v-if="activeTab === 'devices'"
          :devices="devices"
          @update:devices="updateDevices"
          @add-log="addLog"
        />
        <RulesTab 
          v-if="activeTab === 'rules'"
          :rules="rules"
          :devices="devices"
          @update:rules="updateRules"
          @add-log="addLog"
        />
        <SchedulesTab 
          v-if="activeTab === 'schedules'"
          :schedules="schedules"
          :devices="devices"
          @update:schedules="updateSchedules"
          @add-log="addLog"
        />
        <LogsTab 
          v-if="activeTab === 'logs'"
          :logs="logs"
        />
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import DevicesTab from './components/DevicesTab.vue'
import RulesTab from './components/RulesTab.vue'
import SchedulesTab from './components/SchedulesTab.vue'
import LogsTab from './components/LogsTab.vue'
import { DateTime } from 'luxon'

// 状态管理
const activeTab = ref('devices')

// 设备数据
const devices = ref([])
// 规则数据
const rules = ref([])
// 调度任务数据
const schedules = ref([])
// 日志数据
const logs = ref([])

// 从本地存储加载数据
const loadData = () => {
  const savedDevices = localStorage.getItem('smartHomeDevices')
  const savedRules = localStorage.getItem('smartHomeRules')
  const savedSchedules = localStorage.getItem('smartHomeSchedules')
  const savedLogs = localStorage.getItem('smartHomeLogs')

  if (savedDevices) devices.value = JSON.parse(savedDevices)
  if (savedRules) rules.value = JSON.parse(savedRules)
  if (savedSchedules) schedules.value = JSON.parse(savedSchedules)
  if (savedLogs) logs.value = JSON.parse(savedLogs)

  // 如果没有初始数据，添加一些示例设备
  if (devices.value.length === 0) {
    devices.value = [
      {
        id: 'device-1',
        name: '客厅空调',
        type: 'airConditioner',
        status: 'on',
        temperature: 24,
        mode: 'cool',
        location: '客厅'
      },
      {
        id: 'device-2',
        name: '卧室灯光',
        type: 'light',
        status: 'off',
        brightness: 75,
        color: '#ffffff',
        location: '卧室'
      },
      {
        id: 'device-3',
        name: '客厅窗帘',
        type: 'curtain',
        status: 'closed',
        position: 0,
        location: '客厅'
      },
      {
        id: 'device-4',
        name: '温度传感器',
        type: 'temperatureSensor',
        status: 'on',
        temperature: 25,
        location: '客厅'
      },
      {
        id: 'device-5',
        name: '湿度传感器',
        type: 'humiditySensor',
        status: 'on',
        humidity: 65,
        location: '卧室'
      }
    ]
    saveDevices()
  }
}

// 保存数据到本地存储
const saveDevices = () => {
  localStorage.setItem('smartHomeDevices', JSON.stringify(devices.value))
}

const saveRules = () => {
  localStorage.setItem('smartHomeRules', JSON.stringify(rules.value))
}

const saveSchedules = () => {
  localStorage.setItem('smartHomeSchedules', JSON.stringify(schedules.value))
}

const saveLogs = () => {
  localStorage.setItem('smartHomeLogs', JSON.stringify(logs.value))
}

// 更新设备数据
const updateDevices = (newDevices) => {
  devices.value = newDevices
  saveDevices()
}

// 更新规则数据
const updateRules = (newRules) => {
  rules.value = newRules
  saveRules()
}

// 更新调度任务数据
const updateSchedules = (newSchedules) => {
  schedules.value = newSchedules
  saveSchedules()
}

// 添加日志
const addLog = (message) => {
  const logItem = {
    id: Date.now(),
    time: DateTime.now().toFormat('yyyy-MM-dd HH:mm:ss'),
    message: message
  }
  logs.value = [logItem, ...logs.value].slice(0, 100) // 保留最近100条日志
  saveLogs()
}

// 初始化定时器检查规则和调度
const initTimers = () => {
  // 每秒检查一次规则
  setInterval(() => {
    checkRules()
  }, 1000)

  // 每秒检查一次调度任务
  setInterval(() => {
    checkSchedules()
  }, 1000)
}

// 检查规则
const checkRules = () => {
  rules.value.forEach(rule => {
    if (!rule.enabled) return

    // 解析条件
    const conditions = rule.conditions
    let allConditionsMet = true

    conditions.forEach(condition => {
      const device = devices.value.find(d => d.id === condition.deviceId)
      if (!device) return

      switch (condition.type) {
        case 'temperature':
          if (condition.operator === '>' && device.temperature <= condition.value) {
            allConditionsMet = false
          } else if (condition.operator === '<' && device.temperature >= condition.value) {
            allConditionsMet = false
          } else if (condition.operator === '=' && device.temperature !== condition.value) {
            allConditionsMet = false
          }
          break
        case 'humidity':
          if (condition.operator === '>' && device.humidity <= condition.value) {
            allConditionsMet = false
          } else if (condition.operator === '<' && device.humidity >= condition.value) {
            allConditionsMet = false
          } else if (condition.operator === '=' && device.humidity !== condition.value) {
            allConditionsMet = false
          }
          break
        case 'status':
          if (device.status !== condition.value) {
            allConditionsMet = false
          }
          break
        case 'brightness':
          if (condition.operator === '>' && device.brightness <= condition.value) {
            allConditionsMet = false
          } else if (condition.operator === '<' && device.brightness >= condition.value) {
            allConditionsMet = false
          }
          break
        case 'position':
          if (condition.operator === '>' && device.position <= condition.value) {
            allConditionsMet = false
          } else if (condition.operator === '<' && device.position >= condition.value) {
            allConditionsMet = false
          }
          break
      }
    })

    // 如果所有条件满足，执行动作
    if (allConditionsMet && !rule.lastTriggeredAt) {
      executeRuleActions(rule)
      rule.lastTriggeredAt = Date.now()
    } else if (!allConditionsMet) {
      rule.lastTriggeredAt = null
    }
  })
}

// 执行规则动作
const executeRuleActions = (rule) => {
  rule.actions.forEach(action => {
    const device = devices.value.find(d => d.id === action.deviceId)
    if (!device) return

    switch (action.type) {
      case 'toggle':
        device.status = device.status === 'on' ? 'off' : 'on'
        addLog(`规则触发：${rule.name} - ${device.name} ${device.status === 'on' ? '开启' : '关闭'}`)
        break
      case 'setTemperature':
        device.temperature = action.value
        addLog(`规则触发：${rule.name} - ${device.name} 设置温度为 ${action.value}°C`)
        break
      case 'setBrightness':
        device.brightness = action.value
        addLog(`规则触发：${rule.name} - ${device.name} 设置亮度为 ${action.value}%`)
        break
      case 'setPosition':
        device.position = action.value
        addLog(`规则触发：${rule.name} - ${device.name} 设置位置为 ${action.value}%`)
        break
      case 'setMode':
        device.mode = action.value
        addLog(`规则触发：${rule.name} - ${device.name} 设置模式为 ${action.value}`)
        break
    }
  })
  saveDevices()
}

// 检查调度任务
const checkSchedules = () => {
  const now = DateTime.now()
  schedules.value.forEach(schedule => {
    if (!schedule.enabled) return

    // 检查是否应该执行
    const shouldExecute = checkScheduleTime(schedule, now)
    if (shouldExecute && !schedule.lastExecutedAt) {
      executeScheduleActions(schedule)
      schedule.lastExecutedAt = Date.now()
      
      // 如果是一次性任务，执行后禁用
      if (schedule.type === 'once') {
        schedule.enabled = false
      }
    } else if (!shouldExecute) {
      schedule.lastExecutedAt = null
    }
  })
}

// 检查调度时间
const checkScheduleTime = (schedule, now) => {
  const targetTime = DateTime.fromISO(schedule.time)
  
  switch (schedule.type) {
    case 'once':
      return now >= targetTime && now.diff(targetTime).as('minutes') < 1
    case 'daily':
      return now.hour === targetTime.hour && now.minute === targetTime.minute && now.second < 10
    case 'weekly':
      return now.weekday === targetTime.weekday && now.hour === targetTime.hour && now.minute === targetTime.minute && now.second < 10
    case 'custom':
      // 简单的自定义周期实现（分钟）
      if (!schedule.interval) return false
      const lastExecuted = schedule.lastExecutedAt ? DateTime.fromMillis(schedule.lastExecutedAt) : null
      if (!lastExecuted) {
        return now.hour === targetTime.hour && now.minute === targetTime.minute && now.second < 10
      }
      return now.diff(lastExecuted).as('minutes') >= schedule.interval
    default:
      return false
  }
}

// 执行调度动作
const executeScheduleActions = (schedule) => {
  schedule.actions.forEach(action => {
    const device = devices.value.find(d => d.id === action.deviceId)
    if (!device) return

    switch (action.type) {
      case 'toggle':
        device.status = device.status === 'on' ? 'off' : 'on'
        addLog(`调度执行：${schedule.name} - ${device.name} ${device.status === 'on' ? '开启' : '关闭'}`)
        break
      case 'setTemperature':
        device.temperature = action.value
        addLog(`调度执行：${schedule.name} - ${device.name} 设置温度为 ${action.value}°C`)
        break
      case 'setBrightness':
        device.brightness = action.value
        addLog(`调度执行：${schedule.name} - ${device.name} 设置亮度为 ${action.value}%`)
        break
      case 'setPosition':
        device.position = action.value
        addLog(`调度执行：${schedule.name} - ${device.name} 设置位置为 ${action.value}%`)
        break
      case 'setMode':
        device.mode = action.value
        addLog(`调度执行：${schedule.name} - ${device.name} 设置模式为 ${action.value}`)
        break
    }
  })
  saveDevices()
}

// 初始化
onMounted(() => {
  loadData()
  initTimers()
  addLog('系统启动成功')
})
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.app-header {
  text-align: center;
  margin-bottom: 40px;
  color: white;
}

.app-header h1 {
  font-size: 3rem;
  margin-bottom: 12px;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.header-subtitle {
  font-size: 1.2rem;
  opacity: 0.9;
  font-weight: 300;
}

.app-main {
  max-width: 1200px;
  margin: 0 auto;
}

.tab-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  padding: 24px;
  min-height: 500px;
}
</style>
