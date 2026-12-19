# 素材与来源

项目原有品牌图 `dist/assets/strength-editorial.png` 为 AI 生成图像，不代表真实教练或客户。两张 WebP 由它压缩而成。README 界面截图来自本地 v0.4 预览。图标为本项目程序生成的几何体，见 `tools/render-icons.mjs`。光带由 `dist/brand.js` 实时渲染。

原创代码、图标生成器、文档和仓库封面以 MIT 许可提供。AI 生成素材的使用仍应符合适用的平台条款，不构成对肖像、商标或独占权利的保证。

## 3D training and food composition

The adapted, rigged exercise figure in `dist/figure-data.mjs` is built from [MakeHuman community geometry, morph targets and skin weights](https://github.com/makehumancommunity/makehuman/tree/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data), pinned by `tools/build-figure.py`. See the [asset licence](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/LICENSE.md) and [CC0](https://creativecommons.org/publicdomain/zero/1.0/). This project supplies its own movement paths, joint transforms, exercise props, colours and interactive player. Research references for muscle selection are listed in [anatomy.mjs](dist/anatomy.mjs).

© Food Standards Australia New Zealand. AFCD Release 3 and AUSNUT 2023, adapted and scaled for FORMA under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Additional public-domain food data come from USDA FoodData Central. [Source links, changes, terms and estimation method](docs/NUTRITION.md). No endorsement is implied.
