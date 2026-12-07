# Cartonly

Cartonly 是一款本地运行的纸箱唛头设计、排版与打印工具，适用于需要反复制作外箱标识的包装和出货工作。

![Cartonly 唛头编辑器，使用虚构货号和箱规数据展示表格与唛头设计](docs/images/cartonly-editor.png)

## 功能

- **设计唛头** · 在画板上放置文字、表格、图片、条码和二维码。表格支持格内编辑、行列调整和批量设置样式。
- **复用版式** · 保存模板与模块，套用箱规，在货号、数量或装箱序号变化时更新对应内容。
- **批量出货** · 在纸张上排版多个唛头，预览纸张、份数和裁切线，直接打印或导出 PDF。
- **本地保存** · Windows 版可离线工作。`.cartonly` 文件保存在指定目录，箱规、模板和设置可通过应用的数据备份迁移。

## 安装与使用

在 [Releases](https://github.com/keyue-dev/cartonly/releases/latest) 页面选择 Windows x64 安装版或便携版。安装版会关联 `.cartonly` 文件，便携版可直接运行。

打开软件后新建唛头或套用模板，填写内容，进入「排版打印」设置纸张和数量。确认预览后即可打印或导出 PDF。

## 从源码运行

### Windows 桌面版

在安装了 Node.js 22.18 和 npm 的 Windows x64 电脑上，从仓库根目录打开 PowerShell。

```powershell
cd cartonly-desktop
npm.cmd ci
npm.cmd start
```

在 `cartonly-desktop` 目录运行 `npm.cmd run dist:win` 可生成安装版和便携版。生成的文件位于 `cartonly-desktop/dist/`。

### 网页版

从仓库根目录在 PowerShell 中运行下列命令，然后打开 `http://127.0.0.1:8080`。网页数据保存在 `carton-mark/data/`。

```powershell
cd carton-mark
$env:HOST = '127.0.0.1'
node server.js
```

## 代码结构

| 目录 | 用途 |
| --- | --- |
| [`carton-mark/`](carton-mark/) | 编辑器、字体和静态资源，以及 Node.js 服务端 |
| [`cartonly-desktop/`](cartonly-desktop/) | Electron 主进程、本地文件处理和 Windows 构建 |

## 反馈与贡献

欢迎在 **Issues** 提出建议或报告问题。报告问题时请提供 Cartonly 版本、Windows 版本和复现步骤。截图或唛头样例可使用虚构数据。提交代码时，请说明改动涉及的编辑、排版或打印流程，以及如何验证。

## 许可

原创代码采用 [MIT 许可证](LICENSE)。内置字体和第三方组件沿用各自的许可证，详见[第三方许可](carton-mark/public/licenses/README.md)。恪悦电器（Keyue Electric Appliance）的名称、商标及标识由品牌权利人保留，使用这些标识须取得相应授权。
