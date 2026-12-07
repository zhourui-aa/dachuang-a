<template>
	<div class="ability layout-pd">
		<el-card shadow="hover" class="ability-card">
			<template #header>
				<div class="ability-header">
					<div class="ability-header-title">
						<el-icon><ele-MagicStick /></el-icon>
						<span class="ml5">智能能力分析</span>
						<el-tag size="small" type="success" effect="plain" class="ml10" v-if="state.enabled">AI 已就绪</el-tag>
						<el-tag size="small" type="info" effect="plain" class="ml10" v-else>规则版（未配置大模型）</el-tag>
					</div>
					<div>
						<el-button size="small" @click="onReset">重新开始</el-button>
						<el-button size="small" type="primary" :loading="state.reportLoading" :disabled="state.messages.length < 2" @click="onReport">
							生成能力报告
						</el-button>
					</div>
				</div>
			</template>

			<div class="chat-box" ref="chatBoxRef">
				<div v-for="(m, i) in state.messages" :key="i" class="chat-item" :class="m.role === 'user' ? 'chat-item-user' : 'chat-item-ai'">
					<div class="chat-avatar">
						<el-icon v-if="m.role === 'assistant'"><ele-MagicStick /></el-icon>
						<el-icon v-else><ele-User /></el-icon>
					</div>
					<div class="chat-bubble">{{ m.content }}</div>
				</div>
				<div v-if="state.sending" class="chat-item chat-item-ai">
					<div class="chat-avatar"><el-icon><ele-MagicStick /></el-icon></div>
					<div class="chat-bubble chat-typing">正在思考…</div>
				</div>
			</div>

			<div class="chat-input">
				<el-input
					v-model="state.input"
					type="textarea"
					:rows="2"
					resize="none"
					placeholder="输入你的回答，Enter 发送（Shift+Enter 换行）"
					@keydown="onKeydown"
				/>
				<el-button type="primary" class="chat-send" :loading="state.sending" @click="onSend">发送</el-button>
			</div>
		</el-card>

		<!-- 能力报告 -->
		<el-dialog v-model="state.reportVisible" title="综合能力分析报告" width="760px" destroy-on-close>
			<AbilityReport v-if="state.report" :report="state.report" />
		</el-dialog>
	</div>
</template>

<script setup lang="ts" name="ability">
import { reactive, ref, onMounted, nextTick, defineAsyncComponent } from 'vue';
import { ElMessage } from 'element-plus';
import { useAiApi } from '/@/api/ai';

// 引入共用报告组件
const AbilityReport = defineAsyncComponent(() => import('/@/components/abilityReport/index.vue'));

// 定义变量内容
const { chat, report, status } = useAiApi();
const chatBoxRef = ref();

const state = reactive({
	enabled: false,
	sending: false,
	reportLoading: false,
	reportVisible: false,
	input: '',
	messages: [] as Array<{ role: string; content: string }>,
	report: null as any,
});

// 滚动到底部
const scrollToBottom = () => {
	nextTick(() => {
		const el = chatBoxRef.value;
		if (el) el.scrollTop = el.scrollHeight;
	});
};
// 请求 AI 回复
const doChat = async () => {
	state.sending = true;
	try {
		const res: any = await chat(state.messages);
		state.messages.push({ role: 'assistant', content: res.data.reply });
		scrollToBottom();
	} catch (e) {
		/* 错误已由 request 统一提示 */
	} finally {
		state.sending = false;
	}
};
// 发送
const onSend = () => {
	const text = state.input.trim();
	if (!text || state.sending) return;
	state.messages.push({ role: 'user', content: text });
	state.input = '';
	scrollToBottom();
	doChat();
};
// 回车发送（Shift+Enter 换行）
const onKeydown = (e: KeyboardEvent) => {
	if (e.key === 'Enter' && !e.shiftKey) {
		e.preventDefault();
		onSend();
	}
};
// 生成报告
const onReport = async () => {
	if (state.messages.length < 2) return ElMessage.warning('先和 AI 聊几句再生成报告吧');
	state.reportLoading = true;
	try {
		const res: any = await report(state.messages);
		state.report = res.data;
		state.reportVisible = true;
	} finally {
		state.reportLoading = false;
	}
};
// 重新开始
const onReset = () => {
	state.messages = [];
	state.report = null;
	state.reportVisible = false;
	doChat();
};

onMounted(async () => {
	try {
		const res: any = await status();
		state.enabled = !!res.data?.enabled;
	} catch (e) {
		/* 忽略 */
	}
	doChat();
});
</script>

<style scoped lang="scss">
.ability {
	.ability-card {
		:deep(.el-card__body) {
			display: flex;
			flex-direction: column;
			height: calc(100vh - 150px);
		}
	}
	.ability-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		.ability-header-title {
			display: flex;
			align-items: center;
			font-weight: bold;
		}
	}
	.chat-box {
		flex: 1;
		overflow-y: auto;
		padding: 10px 5px;
		.chat-item {
			display: flex;
			margin-bottom: 16px;
			.chat-avatar {
				width: 34px;
				height: 34px;
				border-radius: 50%;
				display: flex;
				align-items: center;
				justify-content: center;
				flex-shrink: 0;
				color: #fff;
			}
			.chat-bubble {
				max-width: 70%;
				padding: 10px 14px;
				border-radius: 8px;
				line-height: 1.7;
				white-space: pre-wrap;
				word-break: break-word;
			}
		}
		.chat-item-ai {
			.chat-avatar {
				background: var(--el-color-primary);
			}
			.chat-bubble {
				margin-left: 10px;
				background: var(--next-bg-main-color);
				color: var(--el-text-color-primary);
			}
		}
		.chat-item-user {
			flex-direction: row-reverse;
			.chat-avatar {
				background: var(--el-color-success);
			}
			.chat-bubble {
				margin-right: 10px;
				background: var(--el-color-primary);
				color: #fff;
			}
		}
		.chat-typing {
			color: var(--el-text-color-secondary);
		}
	}
	.chat-input {
		display: flex;
		align-items: flex-end;
		gap: 10px;
		padding-top: 10px;
		border-top: 1px solid var(--next-border-color-light);
		.chat-send {
			height: 54px;
		}
	}
}
</style>
