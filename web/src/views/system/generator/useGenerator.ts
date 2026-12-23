import { makeCode } from "@/api/system/generator";
import { isProdMode } from "@/utils";
import { getPlatformAccessToken } from "@/utils/platformAuth";

/**
 * 下载生成的代码压缩包
 *
 * @param url 后端返回的下载地址
 * @return Promise<void>
 */
const downloadGeneratorFile = async (url: string) => {
  const { message } = useMessage();
  try {
    const response = await fetch(url, {
      headers: {
        Authorization: getPlatformAccessToken() || ""
      }
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      message.error(error.msg || "下载失败");
      return;
    }
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = "saasadmin-curd.zip";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  } catch {
    message.error("下载失败");
  }
};
export default function useGenerator(showLoading: boolean = true) {
  /**
   * 生成代码
   * @param id 代码生成记录id
   */
  const generatorCode = (id: string, params: Recordable = {}) => {
    const { message } = useMessage();
    const key = "updatable";
    if (isProdMode()) {
      return message.error("生产环境无法使用代码生成！");
    }
    showLoading && message.loading({ content: "正在生成...", key });
    return makeCode(id, params).then(async response => {
      const { data, msg } = response;
      if (response.code == 1) {
        if (data.file) {
          // 下载接口需要平台令牌，先带 Authorization 拉取文件再触发浏览器下载
          await downloadGeneratorFile(data.file);
        }
        await message.success({ content: msg, key, duration: 1 })
        if (data.menu_type == 1) {
          await message.success({ content: "菜单已构建，即将刷新页面", key, duration: 1 })
          location.reload();
          setTimeout(() => {
            location.reload();
          }, 100);
        }
      } else {
        message.error({ content: msg, key, duration: 1 });
      }
      return response;
    });
  }
  return { generatorCode };
}
