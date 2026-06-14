import { GenerateImageRequest, GenerateImageResponse, ModifyImageRequest } from '../types';

const MOCK_IMAGES = [
  'https://picsum.photos/1024/1024?random=1',
  'https://picsum.photos/1024/1024?random=2',
  'https://picsum.photos/1024/1024?random=3',
  'https://picsum.photos/1024/1024?random=4',
  'https://picsum.photos/1024/1024?random=5',
];

const MOCK_MODIFY_IMAGES = [
  'https://picsum.photos/1024/1024?random=6',
  'https://picsum.photos/1024/1024?random=7',
  'https://picsum.photos/1024/1024?random=8',
  'https://picsum.photos/1024/1024?random=9',
  'https://picsum.photos/1024/1024?random=10',
];

// 已知的阿里云 OSS 域名后缀（CORS 未配置，需要走代理）
const OSS_HOST_PATTERNS = [
  'oss-cn-wulanchabu-acdr-1.aliyuncs.com',
  'oss-cn-hangzhou.aliyuncs.com',
  'oss-cn-beijing.aliyuncs.com',
  'oss-cn-shanghai.aliyuncs.com',
  'oss-cn-shenzhen.aliyuncs.com',
  'oss-cn-guangzhou.aliyuncs.com',
  'aliyuncs.com', // 兜底：所有阿里云 OSS 域名
];

/**
 * 判断 URL 是否需要走图片代理
 * - 开发环境：所有外部图片都走代理（Vite proxy 转发到 proxy-server.cjs）
 * - 生产环境：只对已知的 OSS 域名走代理
 */
const shouldProxyImage = (imageUrl: string): boolean => {
  try {
    const url = new URL(imageUrl);
    // data: URL 不需要代理
    if (url.protocol === 'data:') return false;
    // blob: URL 不需要代理
    if (url.protocol === 'blob:') return false;
    // 开发环境：所有外部 https 图片都走代理
    if (import.meta.env.DEV) return true;
    // 生产环境：只代理已知 OSS 域名
    return OSS_HOST_PATTERNS.some(pattern => url.hostname.endsWith(pattern));
  } catch {
    return false;
  }
};

const getImageProxyUrl = (imageUrl: string): string => {
  if (shouldProxyImage(imageUrl)) {
    const encodedUrl = encodeURIComponent(imageUrl);
    return `/api/image-proxy?url=${encodedUrl}`;
  }
  return imageUrl;
};

export const generateImage = async (
  request: GenerateImageRequest,
  apiKey?: string
): Promise<GenerateImageResponse> => {
  if (!apiKey) {
    console.warn('未配置API Key，使用示例图片');
    const randomImage = MOCK_IMAGES[Math.floor(Math.random() * MOCK_IMAGES.length)];
    return {
      success: true,
      imageUrl: randomImage,
    };
  }

  console.log('开始调用阿里云通义万相API...');
  console.log('Prompt:', request.prompt);
  console.log('API Key配置:', apiKey ? '已配置' : '未配置');
  
  try {
    const response = await fetch('/api/dashscope/api/v1/services/aigc/text2image/image-synthesis', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'X-DashScope-Async': 'enable',
      },
      body: JSON.stringify({
        model: 'wanx2.1-t2i-turbo',
        input: {
          prompt: request.prompt,
        },
        parameters: {
          size: request.size || '1024*1024',
        },
      }),
    });

    console.log('API响应状态:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('API请求失败:', response.status, errorText);
      
      let errorMsg = `API请求失败: ${response.status}`;
      if (response.status === 401) {
        errorMsg = 'API Key无效或已过期，请检查API Key配置';
      } else if (response.status === 403) {
        errorMsg = '无权限访问 (403)。请检查：\n1. API Key是否正确\n2. 是否已开通通义万相服务\n3. 账户余额是否充足\n4. 是否为免费密钥（免费密钥无法调用付费API）';
      } else if (response.status === 429) {
        errorMsg = 'API调用频率超限，请稍后重试';
      } else if (response.status === 500) {
        errorMsg = '服务器内部错误，请稍后重试';
      }
      
      return {
        success: false,
        error: errorMsg,
      };
    }

    const data = await response.json();
    console.log('API响应数据:', JSON.stringify(data, null, 2));
    
    // 检查是否有错误码（支持数字和字符串格式）
    const responseCode = data.code || (data.status && data.status.code);
    const responseMessage = data.message || (data.status && data.status.message) || '';
    
    // 检查响应码是否为成功：
    // 1. HTTP状态码为200 且响应体中有output字段（异步任务）
    // 2. 响应码为200或"200"或"Success"
    const hasValidOutput = data.output && (data.output.task_id || data.output.image_url);
    const isSuccess = (response.ok && hasValidOutput) || 
                      responseCode === 200 || responseCode === "200" || responseCode === "Success";
    
    console.log('判断成功:', isSuccess);
    console.log('HTTP响应状态:', response.ok);
    console.log('是否有有效output:', hasValidOutput);
    
    if (isSuccess) {
      // 首先检查是否是异步任务（task_id存在）
      if (data.output && data.output.task_id) {
        console.log('检测到异步任务，开始轮询...');
        console.log('Task ID:', data.output.task_id);
        console.log('任务状态:', data.output.task_status || '未知');
        return await pollTaskResult(data.output.task_id, apiKey);
      }
      
      // 尝试多种可能的响应格式（同步响应）
      let imageUrl = null;
      
      // 格式1: data.output.image_url
      if (data.output && data.output.image_url) {
        imageUrl = data.output.image_url;
        console.log('成功获取图像URL (格式1):', imageUrl);
      }
      // 格式2: data.result.url
      else if (data.result && data.result.url) {
        imageUrl = data.result.url;
        console.log('成功获取图像URL (格式2):', imageUrl);
      }
      // 格式3: data.data.url
      else if (data.data && data.data.url) {
        imageUrl = data.data.url;
        console.log('成功获取图像URL (格式3):', imageUrl);
      }
      
      if (imageUrl) {
        const proxiedUrl = getImageProxyUrl(imageUrl);
        console.log('处理后的图像URL:', proxiedUrl);
        return {
          success: true,
          imageUrl: proxiedUrl,
        };
      }
    }
    
    // 有错误码但获取不到图片
    if (responseCode) {
      console.error(`API返回错误: ${responseCode} - ${responseMessage}`);
      return {
        success: false,
        error: `API错误 ${responseCode}: ${responseMessage || '未知错误'}`,
      };
    }
    
    // 响应格式不符合预期
    console.error('无效的API响应格式:', data);
    console.log('尝试解析所有可能的字段...');
    console.log('- data.code:', data.code);
    console.log('- data.status:', data.status);
    console.log('- data.output:', data.output);
    console.log('- data.result:', data.result);
    console.log('- data.message:', data.message);
    
    return {
      success: false,
      error: `无效的API响应格式。请检查控制台日志并联系开发者。响应码: ${responseCode || '无'}`,
    };
    
  } catch (error: any) {
    console.error('生成图像失败:', error.message || error);
    return {
      success: false,
      error: error.message || '网络请求失败，请检查网络连接或API Key配置',
    };
  }
};

const pollTaskResult = async (taskId: string, apiKey: string): Promise<GenerateImageResponse> => {
  const maxAttempts = 30;
  const interval = 2000;

  for (let i = 0; i < maxAttempts; i++) {
    await new Promise(resolve => setTimeout(resolve, interval));
    console.log(`🔄 轮询第 ${i + 1}/${maxAttempts} 次 (task: ${taskId})...`);

    try {
      const response = await fetch(`/api/dashscope/api/v1/tasks/${taskId}`, {
        headers: { 'Authorization': `Bearer ${apiKey}` },
      });

      const data = await response.json();
      console.log(`📋 轮询 #${i + 1} 响应:`, JSON.stringify(data, null, 2));

      // 多路径检测任务状态
      const taskStatus =
        data.task_status ||
        data.output?.task_status ||
        data.status;

      // 任务失败 → 立即停止，不要继续浪费轮询次数
      if (taskStatus === 'FAILED') {
        const failMsg = data.message || data.output?.message || '任务执行失败';
        console.error('❌ 任务失败:', failMsg);
        return { success: false, error: failMsg };
      }

      // 任务成功 → 提取图片URL
      if (taskStatus === 'SUCCEEDED' || taskStatus === 'SUCCESS') {
        // 尝试所有可能的响应格式，按优先级排列：
        const tryExtract = (rawUrl: string | undefined): string | null => {
          if (!rawUrl) return null;
          console.log('  找到图片URL:', rawUrl.substring(0, 80) + '...');
          return getImageProxyUrl(rawUrl);
        };

        const imageUrl =
          tryExtract(data.output?.results?.[0]?.url) ||
          tryExtract(data.output?.image_url) ||
          tryExtract(data.output?.url) ||
          tryExtract(data.results?.[0]?.url) ||
          tryExtract(data.data?.[0]?.url);

        if (imageUrl) {
          console.log('✅ 轮询成功，最终图片URL:', imageUrl.substring(0, 80) + '...');
          return { success: true, imageUrl };
        }

        // 状态已成功但还没拿到 URL — 可能结果正在写入，继续等
        console.warn('⚠️ 任务状态为成功但尚未提取到图片URL，继续等待...');
        console.warn('  完整响应:', JSON.stringify(data));
      }
      // PENDING 或 RUNNING → 继续等待
    } catch (error) {
      console.error('⚠️ 轮询请求异常:', error, '继续尝试...');
      // 网络异常不立即放弃，继续重试
    }
  }

  console.error('❌ 轮询超时：', maxAttempts, '次尝试后仍未获取到结果');
  throw new Error('图像处理超时，请稍后重试');
};

export const modifyImage = async (
  request: ModifyImageRequest,
  apiKey?: string
): Promise<GenerateImageResponse> => {
  if (!apiKey) {
    console.warn('未配置API Key');
    return {
      success: false,
      error: '未配置API Key，请在设置中配置阿里云通义万相API Key',
    };
  }

  console.log('开始调用阿里云通义万相图像编辑API (wanx2.1-imageedit)...');
  console.log('Prompt:', request.prompt);
  console.log('Base Image URL:', request.imageUrl);

  try {
    // 新版 API：image2image/image-synthesis
    // 模型：wanx2.1-imageedit，function: description_edit（指令编辑）
    const response = await fetch('/api/dashscope/api/v1/services/aigc/image2image/image-synthesis', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'X-DashScope-Async': 'enable',
      },
      body: JSON.stringify({
        model: 'wanx2.1-imageedit',
        input: {
          function: 'description_edit',
          prompt: request.prompt,
          base_image_url: request.imageUrl,
        },
        parameters: {
          n: 1,
          size: '1024*1024',
          watermark: false,
          strength: 0.8,        // 编辑强度：0-1，越高改动越大（默认0.5太保守）
          prompt_extend: true,  // 让模型自动优化 prompt，提升编辑质量
        },
      }),
    });

    console.log('图像编辑API响应状态:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('图像编辑API请求失败:', response.status, errorText);

      let errorMsg = `图像编辑API请求失败: ${response.status}`;
      if (response.status === 401) {
        errorMsg = 'API Key无效或过期，请检查API Key配置';
      } else if (response.status === 400) {
        // 尝试解析错误消息
        try {
          const errData = JSON.parse(errorText);
          errorMsg = errData.message || errorMsg;
        } catch {}
      } else if (response.status === 429) {
        errorMsg = 'API调用频率超限，请稍后重试';
      } else if (response.status === 500) {
        errorMsg = '服务器内部错误，请稍后重试';
      }

      return { success: false, error: errorMsg };
    }

    const data = await response.json();
    console.log('📝 图像编辑API原始响应:', JSON.stringify(data, null, 2));

    // 检测异步任务（task_id 可能在 output 下或顶层）
    const taskId = data.output?.task_id || data.task_id;
    if (taskId) {
      console.log('🔄 检测到异步编辑任务，task_id:', taskId, '开始轮询...');
      const pollResult = await pollTaskResult(taskId, apiKey);
      console.log('✅ 异步编辑任务完成，结果:', pollResult.success ? '成功' : '失败',
        '新URL:', pollResult.imageUrl?.substring(0, 80) + '...');
      return pollResult;
    }

    // 同步响应：尝试多种格式提取图片URL
    const extractAndProxy = (rawUrl: string | undefined): GenerateImageResponse | null => {
      if (!rawUrl) return null;
      const proxiedUrl = getImageProxyUrl(rawUrl);
      console.log('✅ 同步编辑响应，获取到图片URL:', rawUrl.substring(0, 80) + '...');
      return { success: true, imageUrl: proxiedUrl };
    };

    // 按优先级尝试各种响应格式
    const result = extractAndProxy(data.output?.results?.[0]?.url) ||
      extractAndProxy(data.output?.image_url) ||
      extractAndProxy(data.output?.url) ||
      extractAndProxy(data.results?.[0]?.url) ||
      extractAndProxy(data.data?.[0]?.url);

    if (result) return result;

    // 检查错误码
    const respCode = data.code || data.status?.code;
    const respMsg = data.message || data.status?.message || '';
    if (respCode && respCode !== 200 && respCode !== 'Success') {
      console.error(`❌ 图像编辑API返回错误: ${respCode} - ${respMsg}`);
      return { success: false, error: `API错误 ${respCode}: ${respMsg}` };
    }

    // 响应格式未知，打印完整数据方便排查
    console.error('❌ 无法解析的图像编辑API响应，完整数据:', JSON.stringify(data));
    return { success: false, error: '无效的API响应格式，请查看控制台日志' };

  } catch (error: any) {
    console.error('修改图像失败:', error.message || error);
    return {
      success: false,
      error: error.message || '网络请求失败，请检查网络连接或API Key配置',
    };
  }
};