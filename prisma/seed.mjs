// 範例資料:三款拼豆商品,門派(必選單選)、特殊燙(選填多選)、配件(必選單選)三組規格。
// 執行:npm run seed
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// 門派(可於後台自行增刪)
const SECTS = [
  "氣純", "劍純", "萬花", "少林", "七秀", "天策", "藏劍",
  "五毒", "唐門", "丐幫", "明教", "蒼雲", "長歌", "霸刀",
  "蓬萊", "凌雪", "衍天", "刀宗", "藥宗", "萬靈", "段式",
];

// 配件:名稱 + 加價 + 說明(必選單選,成品要搭配什麼五金)
const ACCESSORIES = [
  ["不加", 0, "僅成品本體,不附任何配件。"],
  ["普通款磁鐵", 5, "背面黏貼磁鐵,可吸附於冰箱或鐵製平面。"],
  [
    "鑰匙圈普通款",
    10,
    "附一般款鑰匙圈五金。如有顏色希望請於下方備註欄註明,我們會盡量配合。",
  ],
  [
    "鑰匙圈特殊款",
    20,
    "附特殊款鑰匙圈五金。如有顏色希望請於下方備註欄註明,我們會盡量配合。",
  ],
];

// 特殊燙效果(單選,每種 +$5)
const SPECIALS = [
  "毛巾燙", "澡巾閃", "玻璃閃", "人魚姬細閃",
  "星星細閃", "銀色粗閃", "菱格半桃",
];

async function main() {
  // 清空舊資料(訂單保留,僅重建商品目錄)
  await prisma.option.deleteMany();
  await prisma.optionGroup.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();

  const products = [
    {
      name: "門派徽章・小款",
      basePrice: 120,
      summary: "經典門派標誌,約 5 公分,可做吊飾或別針。",
      description:
        "以 2.6mm 拼豆逐顆排版,還原門派標誌輪廓。\n加選鑰匙圈或磁鐵後可掛於包包、吸附冰箱,不加配件則為桌面小擺飾。\n下單時請選擇門派與配件,若需特殊燙效果可一併加選。",
      sortOrder: 1,
    },
    {
      name: "門派徽章・大款",
      basePrice: 220,
      summary: "放大版門派標誌,約 10 公分,細節更完整。",
      description:
        "大款採用更密的排版密度,門派標誌的細部線條與層次更完整。\n可立於展示架或作為牆面裝飾。\n大款面積較大,熨燙需分區進行,背面熨痕較明顯,屬正常現象。",
      sortOrder: 2,
    },
    {
      name: "門派掛飾・雙面款",
      basePrice: 300,
      summary: "兩面不同配色,可旋轉觀看的車掛/包掛。",
      description:
        "正反兩面各做一次排版後背對背熨合,兩面均可觀看。\n雙面款需兩次排版與熨合工序,製作期較長。\n接合處可能有細微高低差與熨痕,為雙面工法之正常特徵。",
      sortOrder: 3,
    },
  ];

  for (const data of products) {
    const product = await prisma.product.create({ data });

    const sectGroup = await prisma.optionGroup.create({
      data: {
        productId: product.id,
        name: "門派",
        note: "請選擇一個門派,標誌配色依官方主視覺還原。",
        required: true,
        multiple: false,
        sortOrder: 1,
      },
    });
    await prisma.option.createMany({
      data: SECTS.map((name, i) => ({
        groupId: sectGroup.id,
        name,
        priceDelta: 0,
        sortOrder: i + 1,
      })),
    });

    const specialGroup = await prisma.optionGroup.create({
      data: {
        productId: product.id,
        name: "特殊燙",
        required: false,
        multiple: false,
        sortOrder: 2,
      },
    });
    await prisma.option.createMany({
      data: SPECIALS.map((name, i) => ({
        groupId: specialGroup.id,
        name,
        priceDelta: 5,
        sortOrder: i + 1,
      })),
    });

    const accessoryGroup = await prisma.optionGroup.create({
      data: {
        productId: product.id,
        name: "配件",
        note: "請選擇成品要搭配的配件。如有顏色希望,請於下方備註欄註明,我們會盡量配合。",
        required: true,
        multiple: false,
        sortOrder: 3,
      },
    });
    await prisma.option.createMany({
      data: ACCESSORIES.map(([name, priceDelta, description], i) => ({
        groupId: accessoryGroup.id,
        name,
        priceDelta,
        description,
        sortOrder: i + 1,
      })),
    });
  }

  const count = await prisma.product.count();
  console.log(`已建立 ${count} 件商品(含門派 / 特殊燙 / 配件規格)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
