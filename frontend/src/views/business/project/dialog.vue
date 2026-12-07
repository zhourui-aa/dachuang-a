<template>
	<div class="project-dialog-container">
		<el-dialog :title="state.dialog.title" v-model="state.dialog.isShowDialog" width="640px" draggable>
			<el-form ref="formRef" :model="state.form" :rules="state.rules" size="default" label-width="90px">
				<el-row :gutter="35">
					<el-col :span="24" class="mb20">
						<el-form-item label="项目名称" prop="title">
							<el-input v-model="state.form.title" placeholder="请输入项目名称" clearable />
						</el-form-item>
					</el-col>
					<el-col :xs="24" :sm="12" class="mb20">
						<el-form-item label="服务类型" prop="type">
							<el-select v-model="state.form.type" placeholder="请选择服务类型" class="w100">
								<el-option v-for="t in state.serviceTypes" :key="t" :label="t" :value="t" />
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :xs="24" :sm="12" class="mb20">
						<el-form-item label="技术等级" prop="level">
							<el-select v-model="state.form.level" placeholder="请选择技术等级" class="w100">
								<el-option v-for="l in state.levels" :key="l" :label="l" :value="l" />
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :xs="24" :sm="12" class="mb20">
						<el-form-item label="工期(天)" prop="cycle">
							<el-input-number v-model="state.form.cycle" :min="1" :max="3650" controls-position="right" class="w100" />
						</el-form-item>
					</el-col>
					<el-col :xs="24" :sm="12" class="mb20">
						<el-form-item label="价格(元)" prop="price">
							<el-input-number v-model="state.form.price" :min="0" :max="100000000" :step="1000" controls-position="right" class="w100" />
						</el-form-item>
					</el-col>
					<el-col :span="24" class="mb20">
						<el-form-item label="项目描述">
							<el-input v-model="state.form.desc" type="textarea" :rows="3" maxlength="200" show-word-limit placeholder="请简要描述项目需求" />
						</el-form-item>
					</el-col>
					<el-col :span="24" class="mb20">
						<el-form-item label="上架状态">
							<el-switch v-model="state.form.status" inline-prompt active-text="上架" inactive-text="下架" />
							<span class="ml10 project-dialog-tip">下架后学生端将不可见</span>
						</el-form-item>
					</el-col>
				</el-row>
			</el-form>
			<template #footer>
				<span class="dialog-footer">
					<el-button @click="onCancel" size="default">取 消</el-button>
					<el-button type="primary" @click="onSubmit" size="default" :loading="state.loading">{{ state.dialog.submitTxt }}</el-button>
				</span>
			</template>
		</el-dialog>
	</div>
</template>

<script setup lang="ts" name="projectDialog">
import { reactive, ref, onMounted } from 'vue';
import type { FormInstance } from 'element-plus';
import { ElMessage } from 'element-plus';
import { useProjectApi } from '/@/api/project';

// 定义变量内容
const emit = defineEmits(['refresh']);
const { add, update, getServiceType } = useProjectApi();
const formRef = ref<FormInstance>();

const state = reactive({
	loading: false,
	levels: ['P3', 'P4', 'P5', 'P6'],
	serviceTypes: [] as string[],
	form: {
		id: '' as number | string,
		title: '',
		type: '',
		level: '',
		cycle: 30,
		price: 10000,
		desc: '',
		status: true,
	},
	dialog: {
		isShowDialog: false,
		type: 'add',
		title: '',
		submitTxt: '',
	},
	rules: {
		title: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
		type: [{ required: true, message: '请选择服务类型', trigger: 'change' }],
		level: [{ required: true, message: '请选择技术等级', trigger: 'change' }],
	},
});

// 打开弹窗
const openDialog = (type: string, row?: FilterListType) => {
	if (type === 'edit' && row) {
		state.form = {
			id: row.id,
			title: row.title || '',
			type: row.type || '',
			level: row.level || '',
			cycle: Number(row.cycle) || 30,
			price: Number(row.price) || 0,
			desc: row.desc || '',
			status: row.status === undefined ? true : !!row.status,
		};
		state.dialog = { isShowDialog: true, type, title: '修改项目', submitTxt: '修 改' };
	} else {
		state.form = { id: '', title: '', type: '', level: '', cycle: 30, price: 10000, desc: '', status: true };
		state.dialog = { isShowDialog: true, type: 'add', title: '新增项目', submitTxt: '新 增' };
	}
};
// 提交
const onSubmit = () => {
	formRef.value?.validate(async (valid: boolean) => {
		if (!valid) return;
		state.loading = true;
		try {
			const payload = {
				title: state.form.title,
				type: state.form.type,
				level: state.form.level,
				cycle: state.form.cycle,
				price: state.form.price,
				desc: state.form.desc,
				status: state.form.status,
			};
			if (state.dialog.type === 'add') {
				await add(payload);
				ElMessage.success('新增成功');
			} else {
				await update(state.form.id, payload);
				ElMessage.success('修改成功');
			}
			state.dialog.isShowDialog = false;
			emit('refresh');
		} finally {
			state.loading = false;
		}
	});
};
// 取消
const onCancel = () => {
	state.dialog.isShowDialog = false;
};

// 拉取服务类型字典
onMounted(async () => {
	try {
		const res: any = await getServiceType();
		state.serviceTypes = res.data || [];
	} catch (e) {
		/* 忽略 */
	}
});

// 暴露变量
defineExpose({
	openDialog,
});
</script>

<style scoped lang="scss">
.project-dialog-container {
	.project-dialog-tip {
		color: var(--el-text-color-secondary);
		font-size: 12px;
	}
}
</style>
