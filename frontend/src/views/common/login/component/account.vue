<template>
	<el-form size="large" class="login-content-form">
		<el-form-item class="login-animation1">
			<el-input text :placeholder="$t('message.account.accountPlaceholder1')" v-model="state.ruleForm.userName" clearable autocomplete="off" @keyup.enter="onSignIn">
				<template #prefix>
					<el-icon class="el-input__icon"><ele-User /></el-icon>
				</template>
			</el-input>
		</el-form-item>
		<el-form-item class="login-animation2">
			<el-input
				:type="state.isShowPassword ? 'text' : 'password'"
				:placeholder="$t('message.account.accountPlaceholder2')"
				v-model="state.ruleForm.password"
				autocomplete="off"
				@keyup.enter="onSignIn"
			>
				<template #prefix>
					<el-icon class="el-input__icon"><ele-Unlock /></el-icon>
				</template>
				<template #suffix>
					<i
						class="iconfont el-input__icon login-content-password"
						:class="state.isShowPassword ? 'icon-yincangmima' : 'icon-xianshimima'"
						@click="state.isShowPassword = !state.isShowPassword"
					>
					</i>
				</template>
			</el-input>
		</el-form-item>
		<el-form-item class="login-animation3">
			<el-col :span="15">
				<el-input
					text
					maxlength="4"
					:placeholder="$t('message.account.accountPlaceholder3')"
					v-model="state.ruleForm.code"
					clearable
					autocomplete="off"
					@keyup.enter="onSignIn"
				>
					<template #prefix>
						<el-icon class="el-input__icon"><ele-Position /></el-icon>
					</template>
				</el-input>
			</el-col>
			<el-col :span="1"></el-col>
			<el-col :span="8">
				<el-button class="login-content-code" v-waves>1234</el-button>
			</el-col>
		</el-form-item>
		<el-form-item class="login-animation4">
			<el-button type="primary" class="login-content-submit" round v-waves @click="onSignIn" :loading="state.loading.signIn">
				<span>{{ $t('message.account.accountBtnText') }}</span>
			</el-button>
			<div class="login-content-register">
				还没有账号？
				<span @click="onOpenRegister">立即注册</span>
			</div>
		</el-form-item>
	</el-form>

	<!-- 注册账号弹窗 -->
	<el-dialog v-model="state.register.isShow" title="注册账号" width="440px" append-to-body draggable>
		<el-form ref="registerFormRef" :model="state.register.form" :rules="state.register.rules" label-width="82px">
			<el-form-item label="用户名" prop="userName">
				<el-input v-model="state.register.form.userName" placeholder="3-20 位，用于登录" clearable />
			</el-form-item>
			<el-form-item label="密码" prop="password">
				<el-input v-model="state.register.form.password" type="password" show-password placeholder="至少 6 位" />
			</el-form-item>
			<el-form-item label="确认密码" prop="confirmPassword">
				<el-input v-model="state.register.form.confirmPassword" type="password" show-password placeholder="再次输入密码" />
			</el-form-item>
			<el-form-item label="昵称">
				<el-input v-model="state.register.form.nickName" placeholder="选填" clearable />
			</el-form-item>
			<el-form-item label="手机号">
				<el-input v-model="state.register.form.phone" placeholder="选填" clearable />
			</el-form-item>
		</el-form>
		<template #footer>
			<el-button @click="state.register.isShow = false">取 消</el-button>
			<el-button type="primary" :loading="state.register.loading" @click="onRegisterSubmit">注 册</el-button>
		</template>
	</el-dialog>
</template>

<script setup lang="ts" name="loginAccount">
import { reactive, computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import type { FormInstance } from 'element-plus';
import { useI18n } from 'vue-i18n';
import Cookies from 'js-cookie';
import { storeToRefs } from 'pinia';
import { useThemeConfig } from '/@/stores/themeConfig';
import { initFrontEndControlRoutes } from '/@/router/frontEnd';
import { initBackEndControlRoutes } from '/@/router/backEnd';
import { Session } from '/@/utils/storage';
import { formatAxis } from '/@/utils/formatTime';
import { NextLoading } from '/@/utils/loading';
import { useLoginApi } from '/@/api/login';

// 定义变量内容
const { t } = useI18n();
const storesThemeConfig = useThemeConfig();
const { themeConfig } = storeToRefs(storesThemeConfig);
const route = useRoute();
const router = useRouter();
const { signIn, signUp } = useLoginApi();
const registerFormRef = ref<FormInstance>();
const state = reactive({
	isShowPassword: false,
	ruleForm: {
		userName: 'admin',
		password: '123456',
		code: '1234',
	},
	loading: {
		signIn: false,
	},
	register: {
		isShow: false,
		loading: false,
		form: {
			userName: '',
			password: '',
			confirmPassword: '',
			nickName: '',
			phone: '',
		},
		rules: {
			userName: [
				{ required: true, message: '请输入用户名', trigger: 'blur' },
				{ min: 3, max: 20, message: '用户名 3-20 位', trigger: 'blur' },
			],
			password: [
				{ required: true, message: '请输入密码', trigger: 'blur' },
				{ min: 6, message: '密码至少 6 位', trigger: 'blur' },
			],
			confirmPassword: [
				{ required: true, message: '请再次输入密码', trigger: 'blur' },
				{
					validator: (rule: any, value: string, cb: any) =>
						value === state.register.form.password ? cb() : cb(new Error('两次输入的密码不一致')),
					trigger: 'blur',
				},
			],
		},
	},
});

// 时间获取
const currentTime = computed(() => {
	return formatAxis(new Date());
});
// 登录
const onSignIn = async () => {
	// 防止回车/按钮重复提交
	if (state.loading.signIn) return;
	state.loading.signIn = true;
	try {
		// 调用后端登录接口
		const res: any = await signIn({ userName: state.ruleForm.userName, password: state.ruleForm.password });
		// 存储真实 token
		Session.set('token', res.data.token);
		Cookies.set('userName', res.data.userName);
		// 清掉旧的用户信息缓存，强制重新拉取
		Session.remove('userInfo');
		if (!themeConfig.value.isRequestRoutes) {
			// 前端控制路由，2、请注意执行顺序
			const isNoPower = await initFrontEndControlRoutes();
			signInSuccess(isNoPower);
		} else {
			// 后端控制路由
			const isNoPower = await initBackEndControlRoutes();
			signInSuccess(isNoPower);
		}
	} catch (e) {
		// 错误信息已由 request.ts 统一提示
		state.loading.signIn = false;
	}
};
// 登录成功后的跳转
const signInSuccess = (isNoPower: boolean | undefined) => {
	if (isNoPower) {
		ElMessage.warning('抱歉，您没有登录权限');
		Session.clear();
	} else {
		// 初始化登录成功时间问候语
		let currentTimeInfo = currentTime.value;
		// 登录成功，跳到转首页
		// 如果是复制粘贴的路径，非首页/登录页，那么登录成功后重定向到对应的路径中
		if (route.query?.redirect) {
			router.push({
				path: <string>route.query?.redirect,
				query: Object.keys(<string>route.query?.params).length > 0 ? JSON.parse(<string>route.query?.params) : '',
			});
		} else {
			router.push('/');
		}
		// 登录成功提示
		const signInText = t('message.signInText');
		ElMessage.success(`${currentTimeInfo}，${signInText}`);
		// 添加 loading，防止第一次进入界面时出现短暂空白
		NextLoading.start();
	}
	state.loading.signIn = false;
};
// 打开注册弹窗
const onOpenRegister = () => {
	state.register.form = { userName: '', password: '', confirmPassword: '', nickName: '', phone: '' };
	state.register.isShow = true;
};
// 提交注册
const onRegisterSubmit = () => {
	registerFormRef.value?.validate(async (valid: boolean) => {
		if (!valid) return;
		state.register.loading = true;
		try {
			await signUp({
				userName: state.register.form.userName,
				password: state.register.form.password,
				nickName: state.register.form.nickName,
				phone: state.register.form.phone,
			});
			ElMessage.success('注册成功，请登录');
			state.ruleForm.userName = state.register.form.userName;
			state.ruleForm.password = '';
			state.register.isShow = false;
		} finally {
			state.register.loading = false;
		}
	});
};
</script>

<style scoped lang="scss">
.login-content-form {
	margin-top: 20px;
	@for $i from 1 through 4 {
		.login-animation#{$i} {
			opacity: 0;
			animation-name: error-num;
			animation-duration: 0.5s;
			animation-fill-mode: forwards;
			animation-delay: calc($i/10) + s;
		}
	}
	.login-content-password {
		display: inline-block;
		width: 20px;
		cursor: pointer;
		&:hover {
			color: #909399;
		}
	}
	.login-content-code {
		width: 100%;
		padding: 0;
		font-weight: bold;
		letter-spacing: 5px;
	}
	.login-content-submit {
		width: 100%;
		letter-spacing: 2px;
		font-weight: 300;
		margin-top: 15px;
	}
	.login-content-register {
		width: 100%;
		margin-top: 12px;
		text-align: center;
		font-size: 13px;
		color: var(--el-text-color-secondary);
		span {
			color: var(--el-color-primary);
			cursor: pointer;
			margin-left: 4px;
			&:hover {
				text-decoration: underline;
			}
		}
	}
}
</style>
