<template>
	<div class="apply-dialog-container">
		<el-dialog :title="`申请接单：${project?.title || ''}`" v-model="state.isShowDialog" width="640px" draggable>
			<el-alert title="提交后将由管理员审核，审核通过后可查看公司联系方式。" type="info" :closable="false" class="mb15" />
			<el-form ref="formRef" :model="state.form" :rules="state.rules" size="default" label-width="90px">
				<el-row :gutter="35">
					<el-col :xs="24" :sm="12" class="mb20">
						<el-form-item label="姓名" prop="studentName">
							<el-input v-model="state.form.studentName" placeholder="请输入姓名" clearable />
						</el-form-item>
					</el-col>
					<el-col :xs="24" :sm="12" class="mb20">
						<el-form-item label="手机号" prop="studentPhone">
							<el-input v-model="state.form.studentPhone" placeholder="请输入手机号" clearable />
						</el-form-item>
					</el-col>
					<el-col :xs="24" :sm="12" class="mb20">
						<el-form-item label="微信" prop="studentWechat">
							<el-input v-model="state.form.studentWechat" placeholder="请输入微信号" clearable />
						</el-form-item>
					</el-col>
					<el-col :xs="24" :sm="12" class="mb20">
						<el-form-item label="邮箱" prop="studentEmail">
							<el-input v-model="state.form.studentEmail" placeholder="请输入邮箱" clearable />
						</el-form-item>
					</el-col>
					<el-col :xs="24" :sm="12" class="mb20">
						<el-form-item label="学校" prop="studentSchool">
							<el-input v-model="state.form.studentSchool" placeholder="请输入学校" clearable />
						</el-form-item>
					</el-col>
					<el-col :xs="24" :sm="12" class="mb20">
						<el-form-item label="专业" prop="studentMajor">
							<el-input v-model="state.form.studentMajor" placeholder="请输入专业" clearable />
						</el-form-item>
					</el-col>
					<el-col :span="24" class="mb20">
						<el-form-item label="备注">
							<el-input v-model="state.form.remark" type="textarea" :rows="3" maxlength="200" show-word-limit placeholder="可填写你的技能、相关经验等" />
						</el-form-item>
					</el-col>
				</el-row>
			</el-form>
			<template #footer>
				<span class="dialog-footer">
					<el-button @click="state.isShowDialog = false" size="default">取 消</el-button>
					<el-button type="primary" @click="onSubmit" size="default" :loading="state.loading">提交申请</el-button>
				</span>
			</template>
		</el-dialog>
	</div>
</template>

<script setup lang="ts" name="applyDialog">
import { reactive, ref } from 'vue';
import type { FormInstance } from 'element-plus';
import { ElMessage } from 'element-plus';
import { storeToRefs } from 'pinia';
import { useApplyApi } from '/@/api/apply';
import { useUserInfo } from '/@/stores/userInfo';

// props / emits
const props = defineProps<{ project?: FilterListType }>();
const emit = defineEmits(['refresh']);

const { add } = useApplyApi();
const storesUserInfo = useUserInfo();
const { userInfos } = storeToRefs(storesUserInfo);
const formRef = ref<FormInstance>();

const state = reactive({
	isShowDialog: false,
	loading: false,
	form: {
		studentName: '',
		studentPhone: '',
		studentWechat: '',
		studentEmail: '',
		studentSchool: '',
		studentMajor: '',
		remark: '',
	},
	rules: {
		studentName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
		studentPhone: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
	},
});

// 打开弹窗：用后端返回的个人信息自动填充
const openDialog = () => {
	const u: any = userInfos.value || {};
	state.form = {
		studentName: u.nickName || u.userName || '',
		studentPhone: u.phone || '',
		studentWechat: u.wechat || '',
		studentEmail: u.email || '',
		studentSchool: u.school || '',
		studentMajor: u.major || '',
		remark: '',
	};
	state.isShowDialog = true;
};

// 提交
const onSubmit = () => {
	formRef.value?.validate(async (valid: boolean) => {
		if (!valid) return;
		state.loading = true;
		try {
			await add({ projectId: props.project?.id ?? '', ...state.form });
			state.isShowDialog = false;
			ElMessage.success('申请已提交，等待管理员审核');
			emit('refresh');
		} finally {
			state.loading = false;
		}
	});
};

defineExpose({ openDialog });
</script>

<style scoped lang="scss">
.apply-dialog-container {
	:deep(.el-alert) {
		margin-bottom: 15px;
	}
}
</style>
