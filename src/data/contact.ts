import { Language } from '../../types';

export interface SocialLinks {
  wechat: string;
  qq: string;
  xiaohongshu: string;
  bilibili: string;
  px500: string;
}

export interface ContactQRCodes {
  wechat: string;
  qq: string;
}

export interface ContactContent {
  baseLabel: string;
  locationValue: string;
  contactLabel: string;
  emailMeLabel: string;
  email: string;
  wechatLabel: string;
  wechat: string;
  qqLabel: string;
  qq: string;
  hello: string;
  intro: string;
  socials: SocialLinks;
  qrCodes: ContactQRCodes;
  tooltip?: string;
  githubLabel: string;
  footerDesign: string;
}

export const CONTACT_DATA: Record<Language, ContactContent> = {
  zh: {
    baseLabel: "BASE",
    locationValue: "深圳, China",
    contactLabel: "取得联系",
    emailMeLabel: "邮箱",
    email: "1042865014@qq.com",
    wechatLabel: "微信",
    wechat: "13684950887",
    qqLabel: "QQ",
    qq: "1042865014",
    hello: "你好 ;-)",
    intro: "欢迎探讨与合作。",
    socials: {
      wechat: "13684950887",
      qq: "1042865014",
      xiaohongshu: "YourID",
      bilibili: "YourID",
      px500: "YourID"
    },
    qrCodes: {
      wechat: "/images/contact/wechat.jpg",
      qq: "/images/contact/qq.jpg"
    },
    githubLabel: "GitHub",
    footerDesign: "Powered by Gemini 3 Pro"
  },
  en: {
    baseLabel: "BASE",
    locationValue: "Shenzhen, China",
    contactLabel: "Get in touch",
    emailMeLabel: "Email",
    email: "1042865014@qq.com",
    wechatLabel: "WeChat",
    wechat: "13684950887",
    qqLabel: "QQ",
    qq: "1042865014",
    hello: "Hello ;-)",
    intro: "Welcome to discuss & cooperate.",
    socials: {
      wechat: "13684950887",
      qq: "1042865014",
      xiaohongshu: "YourID",
      bilibili: "YourID",
      px500: "YourID"
    },
    qrCodes: {
      wechat: "/images/contact/wechat.jpg",
      qq: "/images/contact/qq.jpg"
    },
    githubLabel: "GitHub",
    footerDesign: "Powered by Gemini 3 Pro"
  }
};