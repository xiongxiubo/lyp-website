export interface SiteConfig {
  name: string;
  company: string;
  miniProgramQrCode: string;
  photographerDownloadUrl: string;
  businessPhone: string;
  businessEmail: string;
  address: string;
  icpNumber: string;
}

// 填入正式资料后，对应入口会自动显示。二维码填写 public 下的路径。
export const site: SiteConfig = {
  name: "旅艺拍",
  company: "河南旅艺拍数字科技有限公司",
  miniProgramQrCode: "",
  photographerDownloadUrl: "",
  businessPhone: "",
  businessEmail: "",
  address: "",
  icpNumber: "豫ICP备2026034896号",
};

export const photographerPrivacy = {
  label: "摄影师隐私政策",
  to: "/photographer-privacy",
};

export const navigation = [
  { label: "首页", to: "/" },
  { label: "产品与服务", to: "/#product-services" },
  { label: "城市/景区代理", to: "/#collab-partners" },
  { label: "摄影师入驻", to: "/photographers" },
  { label: "关于我们", to: "/about" },
];
