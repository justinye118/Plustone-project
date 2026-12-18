# Plustone 预饰面复合墙板｜美国版画册与网站交付

**V2 · 2026-12-17**　[下载网站包](site.zip?raw=1)　·　[预览 6 页英文 PDF](site/guide.pdf)　·　[浏览网站目录](site/)　·　[核对文件](SHA256SUMS)

面向美国地下室等室内非承重墙面。读者可以看到预饰面板与常见涂装石膏板的工序差别，再看墙板怎样安装、怎样从室内拆出一块中板，以及浸水与挂载的实拍记录。

| 我现在要做什么 | 从哪里开始 |
| --- | --- |
| 看成果、给客户演示 | 打开 [英文产品指南](site/guide.pdf)。6 页均为美制 Letter，带 5 个演示链接。 |
| 把页面放上服务器 | 下载 [site.zip](site.zip?raw=1)，解压后把里面的 **11 个文件** 按原目录上传到独立路径。见[部署步骤](#deploy)。 |
| 修改网页、提取图片 | 编辑 [index.html](site/index.html) 和 [guide.css](site/guide.css)。[8 张图片](site/assets/) 可单独下载。 |
| 分配补拍、补齐资料 | 对照[原画册逐页表](#pages)交片。先定三款饰面，核对防火试样，再拍同一面墙的安装和换板。 |

<a href="site/guide.pdf"><img src="site/assets/room.jpg" alt="地下室应用概念图，点击查看英文 PDF" width="46%"></a> <a href="site/assets/access.jpg"><img src="site/assets/access.jpg" alt="中间一块墙板从室内抽出的概念图" width="46%"></a>

*应用空间和拆换关系均为原创示意。测试部分使用现场照片。*

<a id="deploy"></a>
## 网站怎样部署

**只上传 `site/` 里的内容。** ZIP 与该目录内容一致，约 4 MB。网站为静态 HTML 和 CSS，无需安装依赖、运行构建或配置数据库。GitHub 中的 HTML 链接显示源码，查看实际页面请解压后打开 `index.html`。

1. **下载并解压。** 若 GitHub 显示二进制文件预览，点 **Download raw file**。确认解压目录第一层就有 `index.html`。可用 `shasum -a 256 site.zip` 与 [SHA256SUMS](SHA256SUMS) 首行核对。
2. **独立部署。** 用服务器文件管理器或 SFTP 新建目录，例如 `/us-panels/`。上传下列目录内容，保留大小写和相对位置。已有同名页面时先备份，或在新目录预览。保留原站根目录的首页和配置。
3. **验收后接入。** 在手机与电脑打开该目录网址。确认全部图片、PDF 和演示可用后，再给原站导航加入口。若实际路径不同，按实际地址改链接。

```text
/us-panels/
├── index.html
├── guide.css
├── guide.pdf
└── assets/
    ├── room.jpg
    ├── panels.jpg
    ├── finish.jpg
    ├── layers.jpg
    ├── tank.jpg
    ├── sample.jpg
    ├── fixture.jpg
    └── access.jpg
```

网站导航示例，假设静态目录位于域名根路径下。

```html
<a href="/us-panels/">U.S. Product Guide</a>
```

<details>
<summary>开发人员本地预览、验收与回退</summary>

在下载 `site.zip` 的目录下运行，使用一个空的预览目录。

```sh
mkdir -p preview/us-panels
unzip site.zip -d preview/us-panels
python3 -m http.server 8080 --bind 127.0.0.1 --directory preview
```

浏览器打开 `http://127.0.0.1:8080/us-panels/`。检查结束按 Ctrl+C。若已取到整个项目，在 `wall-panels-v2/` 内运行 `shasum -a 256 -c SHA256SUMS` 可核对压缩包及全部网站文件。

- [ ] 目录默认文档为 `index.html`。样式、8 张图片和 PDF 都返回 200，内容类型分别为 `text/css`、`image/jpeg`、`application/pdf`。若子目录被原站路由接管，请将该路径交给静态文件服务。
- [ ] 窄屏无横向滚动，页首 5 个导航及返回顶部可用。PDF 可下载，打开后共 6 页，文字与页面一致。
- [ ] 打开下方 5 个站外演示并检查语言和播放。若演示迁移，先更改网页链接并重新导出 PDF。
- [ ] 如需回退，撤下新增导航，恢复上一版目录。若使用 CDN，同步刷新该子目录缓存。

</details>

## 已完成哪些工作

将原有八步安装、正面拆换和测试素材串成一份全英文指南。网页与 PDF 采用同一份正文，按下面的顺序组织。**16 页为画册策划页码，6 页为本次可部署的精简版。** 未完成的图位、内部批注、拍摄分工和检测原件均不进入网站包。

| PDF 页 | 网页定位 | 访客能看到的内容 | 可复用素材 |
| --- | --- | --- | --- |
| 01 | `#overview` | 地下室应用和可拆换预饰面板 | [02A 空间](site/assets/room.jpg) |
| 02 | `#finish` | 涂装石膏板与预饰面板的现场工序、板边与接缝 | [01A 组板](site/assets/panels.jpg) · [05A 饰面](site/assets/finish.jpg) |
| 03 | `#design` | HPC 或 UHPC 饰面、粘结层、增强背衬，以及 HPC 材料参考值 | [04A 分层](site/assets/layers.jpg) |
| 04 | `#tests` | 半年浸水观察和 105 kg 挂载记录 | [08A 水池](site/assets/tank.jpg) · [08B 板面](site/assets/sample.jpg) · [09A 挂载](site/assets/fixture.jpg) |
| 05 | `#install` | 从轨道定位到完工检查的八步安装 | [安装导览](https://plustone.digitwalk.co/index.html?lang=en) · [交互演示](https://plustone.digitwalk.co/interactive.html?lang=en) |
| 06 | `#service` | 封背条件下拆出中板、检查墙腔、复装收口 | [12A 拆换示意](site/assets/access.jpg) · [拆卸演示](https://plustone.digitwalk.co/removal.html?lang=en) |

**外部依赖**　[浸水演示](https://plustone.digitwalk.co/water.html?lang=en) 和 [挂载演示](https://plustone.digitwalk.co/load.html?lang=en) 从第 04 页进入。它们和安装、交互、拆卸都继续使用现有演示站。页面正文、图片和 PDF 可离线查看，演示视频及交互需要联网。网站包不含整站播放器和视频原件。

**历史衔接**　[前期网站逐镜与 Blender 修改建议](https://github.com/justinye118/Plustone-project/blob/c0bf62defff4d72af8a71a4849b259ef51945a25/plustone-review/README.md) 供追溯原演示与镜头安排。[挂载视频](https://github.com/justinye118/Plustone-project/blob/c0bf62defff4d72af8a71a4849b259ef51945a25/plustone-review/review-assets/load-105kg/web.mp4) 可单独取用。新版画册的页码、图号和文字请以本页为准。

<a id="pages"></a>
## 16 页画册逐页表

内部保留英文框架、逐页补图工作版、两页看稿单和分工表。原 12 页稿仅供回查，本轮统一用 V2 图号。**34 个图位中，5 张原创示意、3 张现场照片已用于网页，14 张拟换拍，12 个图位待补。** 下表末列对应精简版 PDF 页码。

| 画册页 | 主题及已有内容 | 下一步交付 | PDF |
| --- | --- | --- | --- |
| 01 | 封面，01A 多块板边示意 | 主推板正面与切边棚拍，保持同一饰面 | 02 |
| 02 | 地下室场景，02A 空间示意 | 同视角拍完工墙面，保留窗、墙角和踢脚线 | 01 |
| 03 | 常规涂装石膏板与预饰面板工序 | 要写节省时间时，补同面积、相同完成面的用工与等待记录 | 02 |
| 04 | 04A 饰面、粘结层和背衬分解 | 按选定样板核对层序、切边、比例和材料名称 | 03 |
| 05 | 05A 接缝示意，05B 旧样片 | 换拍 05B，补 05C、05D。三款同光、同尺度，附英文名和样号 | 02 |
| 06 | HPC 材料参考下限，已换算美制 | 成品对比需提供相同条件下的抗折、冲击等原始记录 | 03 |
| 07 | 防火、热阻、隔声三个资料位 | 07A 分级报告与试样，07B 对应厚度的成品 R 值，07C 对应整墙构造的 STC | 暂留 |
| 08 | 08A 水池、08B 取出后板面实拍 | 保留图片，补样号和半年观察起止日期 | 04 |
| 09 | 09A 试件、挂件与配重实拍 | 保留图片，补挂点详图、计时与巡检记录 | 04 |
| 10 | 安装前四步，已有旧镜头 | 换拍 10A–D，轨道找平、安装码对线、踢脚线、正向压扣 | 05 |
| 11 | 安装后四步，已有旧镜头 | 换拍 11A–D，垫块调平、末板裁配、铝合金收口条、完工检查 | 05 |
| 12 | 12A 封背墙的中板拆出示意 | 核对轨道与让缝关系，保留正面拆出的视角 | 06 |
| 13 | 中板拆下、检查和复装 | 换拍 13A、13B 吸盘先下后上，补 13C 墙腔、13D 新板 B2、13E 复装全景 | 06 |
| 14 | 收口和规格 | 换拍 14A 铝合金收口条、14B 美式踢脚线，补 14C 门套。核板幅、单重及装后厚度 | 05–06 仅工法 |
| 15 | 工厂与品控 | 换拍 15A 三板全景，补 15B 工位、15C 尺寸抽检、15D 护角包装 | 暂留 |
| 16 | 演示与下一步 | 现用 5 个演示链接。新片和样品申请页确定后替换 | 04–06 |

**现场交片**　八步安装和中板拆换用同一面封背墙。正机位固定、全程原速，第二机位补手部特写和横向照片。换板先拍踢脚线、取条和左右让缝，再拍吸盘释放、墙腔、新板及复装。文件名以图号开头，如 `10D_S04_CAM2_T02.mov` 和 `10D_S04_01.jpg`。原片及报告按内部流程交接，公开目录只放选定成片和获准摘要。

## 更新时要保留的技术口径

- **应用与工法**　比较室内非承重墙的完成面工序。安装码对线后正向压扣，铝合金收口条统一用 *aluminum joint trim*。示意图标明渲染属性，不能当作实景案例或尺寸图。
- **材料强度**　按 T/CBMF 346-2025 第 7.3 节表 2 注 1，HPC 构件结构层的面外抗压、平均抗弯、单块抗弯下限依次约为 8,702、2,901、2,466 psi，单位面积抗冲击约为 891 ft·lbf/ft²。保留材料和表号，不延伸为整板实测或相对提升倍数。
- **两项观察**　半年浸水后样板表面未见开裂、霉斑或起泡。木架试件自 2026 年 11 月 9 日挂载 105 kg（约 231 lb），观察超过一个月。项目约定 2 小时，计时器每 100 小时归零。此记录不作为通用设计荷载或美国认证。
- **需凭报告补入的项目**　防火等级、成品热阻和整墙隔声分别核对试样、方法、单位、报告号及页码。芯材导热系数不能直接填入成品 R 值栏。页面暂不列未核对的等级和规格。

## 下次怎样更新网站包

1. 在 `site/` 修改文案、图片及替代文字，保留章节 ID。换成实拍后同步更新图注。视频地址变更时一并改链接。
2. 用 Chrome 打开网页并让全部图片加载完毕，选择打印为 PDF。纸张 Letter、缩放 100%、无边距、开启背景图形、关闭页眉页脚。检查 6 页、图注和链接后更新 `site/guide.pdf`。
3. 在 `wall-panels-v2/` 目录运行以下命令。若增减素材，先同步调整文件表和命令。生成新包后在空目录解压预览，再把网页、PDF、压缩包、校验表和本页一起提交。

```sh
(
  set -e
  cd site
  zip -X -q -FS ../site.zip index.html guide.css guide.pdf assets/*.jpg
)
shasum -a 256 site.zip site/index.html site/guide.css site/guide.pdf site/assets/*.jpg > SHA256SUMS
shasum -a 256 -c SHA256SUMS
```

本版已在本地根目录与子目录验证。测试包括 320 至 1440 像素间的 9 种宽度、8 张图片、8 个安装步骤、章节跳转、PDF 下载和压缩包解压一致性。实际域名、发布目录、生产缓存由部署方按站点配置验收。
