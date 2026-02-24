<template>
  <div class="page">
    <a-card>
      <div class="header">
        <h1>Lista de Tarefas</h1>
        <a-tag color="blue">{{ pendingCount }} pendente(s)</a-tag>
      </div>

      <div class="form-row">
        <a-input
          v-model:value="newTitle"
          placeholder="Digite uma nova tarefa"
          size="large"
          @pressEnter="handleCreate"
        />
        <a-button type="primary" size="large" :loading="creating" @click="handleCreate">
          Adicionar
        </a-button>
      </div>

      <a-table :data-source="tasks" :columns="columns" :pagination="false" :loading="loading" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'done'">
            <a-switch :checked="record.done" :loading="updatingId === record.id" @change="toggleDone(record)" />
          </template>

          <template v-else-if="column.key === 'title'">
            <span :class="{ 'done-row': record.done }">{{ record.title }}</span>
          </template>

          <template v-else-if="column.key === 'updatedAt'">
            {{ formatDate(record.updatedAt) }}
          </template>

          <template v-else-if="column.key === 'actions'">
            <a-space>
              <a-button type="link" @click="openEdit(record)">Editar</a-button>
              <a-popconfirm title="Excluir esta tarefa?" ok-text="Sim" cancel-text="Não" @confirm="handleDelete(record.id)">
                <a-button type="link" danger>Excluir</a-button>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      v-model:open="editOpen"
      title="Editar tarefa"
      ok-text="Salvar"
      cancel-text="Cancelar"
      :confirm-loading="savingEdit"
      @ok="handleSaveEdit"
    >
      <a-input v-model:value="editTitle" placeholder="Título da tarefa" />
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { message } from 'ant-design-vue'
import { createTask, deleteTask, listTasks, type Task, updateTask } from './api'

const tasks = ref<Task[]>([])
const loading = ref(false)
const creating = ref(false)
const updatingId = ref<number | null>(null)
const newTitle = ref('')
const editOpen = ref(false)
const editTitle = ref('')
const savingEdit = ref(false)
const selectedTaskId = ref<number | null>(null)

const pendingCount = computed(() => tasks.value.filter((task) => !task.done).length)

const columns = [
  {
    title: 'Feito',
    key: 'done',
    width: 100
  },
  {
    title: 'Tarefa',
    key: 'title',
    dataIndex: 'title'
  },
  {
    title: 'Atualizada em',
    key: 'updatedAt',
    width: 190
  },
  {
    title: 'Ações',
    key: 'actions',
    width: 150
  }
]

const loadTasks = async () => {
  loading.value = true

  try {
    tasks.value = await listTasks()
  } catch (error) {
    message.error((error as Error).message)
  } finally {
    loading.value = false
  }
}

const handleCreate = async () => {
  const title = newTitle.value.trim()

  if (title.length < 3) {
    message.warning('O título precisa ter pelo menos 3 caracteres')
    return
  }

  creating.value = true

  try {
    const created = await createTask(title)
    tasks.value = [created, ...tasks.value]
    newTitle.value = ''
    message.success('Tarefa criada')
  } catch (error) {
    message.error((error as Error).message)
  } finally {
    creating.value = false
  }
}

const toggleDone = async (task: Task) => {
  updatingId.value = task.id

  try {
    const updated = await updateTask(task.id, { done: !task.done })
    tasks.value = tasks.value.map((item) => (item.id === updated.id ? updated : item))
  } catch (error) {
    message.error((error as Error).message)
  } finally {
    updatingId.value = null
  }
}

const openEdit = (task: Task) => {
  selectedTaskId.value = task.id
  editTitle.value = task.title
  editOpen.value = true
}

const handleSaveEdit = async () => {
  const taskId = selectedTaskId.value

  if (!taskId) {
    return
  }

  if (editTitle.value.trim().length < 3) {
    message.warning('O título precisa ter pelo menos 3 caracteres')
    return
  }

  savingEdit.value = true

  try {
    const updated = await updateTask(taskId, { title: editTitle.value.trim() })
    tasks.value = tasks.value.map((item) => (item.id === updated.id ? updated : item))
    editOpen.value = false
    message.success('Tarefa atualizada')
  } catch (error) {
    message.error((error as Error).message)
  } finally {
    savingEdit.value = false
  }
}

const handleDelete = async (id: number) => {
  updatingId.value = id

  try {
    await deleteTask(id)
    tasks.value = tasks.value.filter((task) => task.id !== id)
    message.success('Tarefa removida')
  } catch (error) {
    message.error((error as Error).message)
  } finally {
    updatingId.value = null
  }
}

const formatDate = (value: string) => {
  const date = new Date(value + 'Z')
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('pt-BR')
}

onMounted(loadTasks)
</script>