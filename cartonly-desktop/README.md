# Cartonly 桌面版（Windows）

双击安装程序安装，或直接双击便携版启动。两个版本在同一个 Windows 用户下共用数据。

桌面版可以离线编辑唛头、保存模板和导出 PDF。唛头以 `.cartonly` 保存到你选择的位置；安装版会关联这个扩展名，便携版可以通过「打开文件」或拖放打开它。首页可固定常用目录。

箱规、模板、设置等保存在 `%APPDATA%\Cartonly\data\db.json`，自动备份保存在同目录的 `backup` 文件夹。可在「设置 → 数据」中导出或导入应用数据备份，唛头通过复制原 `.cartonly` 文件备份。

- 本机试运行：`npm start`
- 打 Windows 包：`npm run dist:win` → `dist/` 里有安装程序和便携版
- 网页代码改了以后重新打包即可（打包前会自动从 ../carton-mark 同步）
