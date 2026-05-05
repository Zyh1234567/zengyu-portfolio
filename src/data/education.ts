import { Language, Experience, HonorsData } from '../../types';

export interface EducationPageContent {
  title: string;
  about: string;
  openToWork: string;
  viewHonorsLabel: string;
  honorsTitle: string;
  competitionsTitle: string;
  scholarshipsLabel: string;
  titlesLabel: string;
  experiences: Experience[];
  honors: HonorsData;
}

export const EDUCATION_DATA: Record<Language, EducationPageContent> = {
  zh: {
    title: "关于我",
    about: "擅长电商视觉与产品渲染，精通 PS、C4D、OC 渲染，具备扎实的执行力与快速学习能力，熟悉详情页与主图设计流程，注重细节与团队协作。",
    openToWork: "求职中",
    viewHonorsLabel: "下载简历",
    honorsTitle: "简历内容",
    competitionsTitle: "项目经验",
    scholarshipsLabel: "技能",
    titlesLabel: "教育背景",
    experiences: [
      {
        id: '1',
        year: '2024.06 - 2025.05',
        title: '3D 设计师 / 电商视觉设计',
        institution: '深圳灵辰文化传媒有限公司',
        description: '负责品牌产品主图与详情页设计，参与项目前期视觉规划与风格搭建，独立完成产品建模与渲染，并结合活动节点输出多套视觉方案。',
        type: 'work'
      },
      {
        id: '2',
        year: '2025.06 - 2026.03',
        title: '3D 设计师 / 电商视觉设计',
        institution: '深圳三悦科技有限公司',
        description: '负责品牌产品主图与详情页设计，根据产品卖点和用户场景制定页面视觉表现，参与产品拍摄与视觉方向制定，并完成后期图片处理。',
        type: 'work'
      }
    ],
    honors: {
      scholarships: [
        "电商视觉设计",
        "产品渲染",
        "详情页设计",
        "主图设计",
        "PS",
        "C4D",
        "OC",
        "团队协作"
      ],
      titles: [
        "本科",
        "广东工业大学"
      ],
      competitions: [
        {
          level: "美妆品牌视觉整合项目",
          awards: [
            "参与某美妆品牌从 KV 主图到详情页的整体视觉输出，结合产品进行前期视觉调性探索，完成产品建模与渲染，强化质感表达与页面统一性。"
          ]
        },
        {
          level: "投影仪科技产品主视觉项目",
          awards: [
            "负责投影仪类产品的主图设计与渲染输出，围绕产品建模、材质光感调试与场景氛围搭建，适配多套电商主图方案。"
          ]
        }
      ]
    }
  },
  en: {
    title: "About Me",
    about: "Specialized in e-commerce visuals and product rendering, skilled in PS, C4D and Octane Render, with strong execution, fast learning ability, detail awareness, and collaborative workflow experience.",
    openToWork: "Seeking Opportunities",
    viewHonorsLabel: "Download Resume",
    honorsTitle: "Resume Details",
    competitionsTitle: "Project Experience",
    scholarshipsLabel: "Skills",
    titlesLabel: "Education",
    experiences: [
      {
        id: '1',
        year: '2024.06 - 2025.05',
        title: '3D Designer / E-commerce Visual Designer',
        institution: 'Shenzhen Lingchen Culture Media Co., Ltd.',
        description: 'Responsible for product hero images and detail page design, participated in early-stage visual planning and style direction, independently completed product modeling and rendering, and delivered multiple visual solutions for campaign needs.',
        type: 'work'
      },
      {
        id: '2',
        year: '2025.06 - 2026.03',
        title: '3D Designer / E-commerce Visual Designer',
        institution: 'Shenzhen Sanyue Technology Co., Ltd.',
        description: 'Responsible for product hero images and detail page design, developed page visuals based on product selling points and user scenarios, participated in product photography direction, and completed post-processing work.',
        type: 'work'
      }
    ],
    honors: {
      scholarships: [
        "E-commerce Visual Design",
        "Product Rendering",
        "Detail Page Design",
        "Hero Image Design",
        "Photoshop",
        "C4D",
        "Octane Render",
        "Team Collaboration"
      ],
      titles: [
        "Bachelor's Degree",
        "Guangdong University of Technology"
      ],
      competitions: [
        {
          level: "Beauty Brand Visual Integration Project",
          awards: [
            "Participated in the overall visual output from KV hero images to detail pages, explored visual direction, completed product modeling and rendering, and improved texture expression and page consistency."
          ]
        },
        {
          level: "Projector Technology Product Hero Visual Project",
          awards: [
            "Responsible for hero image design and rendering output for projector products, focusing on product modeling, material and lighting adjustment, scene styling, and multi-platform visual adaptation."
          ]
        }
      ]
    }
  }
};