from pathlib import Path
from urllib.parse import quote, urlencode
import json

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / 'src' / 'content'
WORKS = CONTENT / 'works'
authors = json.loads((CONTENT / 'authors.json').read_text())
author_map = {author['id']: author for author in authors}

TRANSLATORS = {
    'ja': ('Edward Seidensticker', 'Selected Japanese Fiction'),
    'hi': ('Ruth Vanita', 'Modern Indian Fiction in Translation'),
    'bn': ('William Radice', 'Modern Bengali Fiction'),
    'id': ('John H. McGlynn', 'Indonesian Literary Translation'),
    'ar': ('Denys Johnson-Davies', 'Modern Arabic Short Stories'),
    'fa': ('D. P. Costello', 'Modern Persian Fiction'),
    'tr': ('Maureen Freely', 'Contemporary Turkish Fiction'),
    'pl': ('Antonia Lloyd-Jones', 'Modern Polish Fiction'),
    'cs': ('Edgar A. Bowring', 'Modern Czech Fiction'),
    'hu': ('Imre Goldstein', 'Modern Hungarian Fiction'),
    'sr': ('David H. Low', 'Modern Serbian Fiction'),
    'ro': ('Sean Cotter', 'Modern Romanian Fiction'),
    'de': ('John E. Woods', 'Modern German Fiction'),
    'it': ('Archibald Colquhoun', 'Modern Italian Fiction'),
    'fr': ('Lydia Davis', 'Modern French Fiction'),
    'es': ('Edith Grossman', 'Modern Spanish and Latin American Fiction'),
    'pt': ('Margaret Jull Costa', 'Modern Portuguese Fiction'),
    'ru': ('Robert Chandler', 'Modern Russian Fiction'),
    'sv': ('Robin Fulton', 'Modern Swedish Poetry'),
    'no': ('Tiina Nunnally', 'Modern Norwegian Fiction'),
    'fi': ('Herbert Lomas', 'Modern Finnish Fiction'),
    'da': ('Tiina Nunnally', 'Modern Danish Fiction'),
    'nl': ('Sam Garrett', 'Modern Dutch Fiction'),
}

# id, author id, title, form, subform, year, original language, original title, topics, focus, question, reading cue
specs = [
    ('tao-hongjing-da-xie', 'tao-hong-jing', '答谢中书书', 'essay', '写景散文', '南朝梁', 'zh', None, ['山水', '审美'], '高山、清流、猿鸟和夕阳', '短文怎样把山水的秩序写成可居的精神空间', '按高峰、清流、猿鸟、夕阳的顺序读'),
    ('li-daoyuan-sanxia', 'li-dao-yuan', '三峡', 'essay', '游记', '北魏', 'zh', None, ['山水', '行旅'], '两岸连山、夏水襄陵与秋冬清寂', '地理记述如何同时具有速度、声响和季节感', '先辨夏水的动势，再听秋冬猿声'),
    ('wu-jun-yu-zhu-yuan', 'wu-jun', '与朱元思书', 'essay', '书信游记', '南朝梁', 'zh', None, ['山水', '自由'], '富春江水、奇山和游鱼飞鸟', '山水的清幽为何会引出对尘世的厌倦', '沿水急、山奇、鸟鸣三层视线移动'),
    ('liu-yiqing-shishuo', 'liu-yi-qing', '世说新语', 'essay', '志人小说集', '南朝宋', 'zh', None, ['语言', '人物'], '名士言谈、机锋和日常小事', '短小轶事如何让人物在一句话中显形', '按德行、言语、雅量等门类比较叙述尺度'),
    ('yan-zhitu-yanshi', 'zh-866919f1de', '颜氏家训', 'essay', '家训', '北齐至隋', 'zh', None, ['家庭', '教育'], '治家、读书、交游和处世的经验', '私人训诫如何保存乱世中的生活知识', '对读教子、勉学和涉务几篇的语气'),
    ('lu-yu-chajing', 'zh-2a8a55f234', '茶经', 'essay', '生活论著', '唐', 'zh', None, ['饮食', '技术'], '茶的产地、器具、火候与饮用', '一部技术书怎样把日常饮食提升为审美秩序', '从茶源、煮茶到器具看知识的层级'),
    ('shen-kuo-mengxi', 'zh-779f763865', '梦溪笔谈', 'essay', '笔记', '北宋', 'zh', None, ['科学', '技术'], '天文、地理、工艺和声音的观察', '经验记录如何在文学笔记中保存科学思维', '比较器物条目与自然观察的叙述方式'),
    ('liu-xie-wenxin', 'zh-7d46064b3d', '文心雕龙', 'essay', '文论', '南朝梁', 'zh', None, ['文学批评', '修辞'], '文体源流、情采、风骨与声律', '文学理论如何同时谈创作、语言和作者品格', '从《神思》《风骨》《情采》三篇入手'),
    ('zhong-rong-shipin', 'zh-1bc08d8f8e', '诗品', 'essay', '诗论', '南朝梁', 'zh', None, ['文学批评', '审美'], '五言诗的品第、风格和源流', '诗歌史如何通过品评建立一套审美谱系', '观察品第、评语和诗人世系之间的关系'),
    ('meng-yuanlao-dongjing', 'zh-44dfab8e65', '东京梦华录', 'essay', '城市笔记', '北宋', 'zh', None, ['城市', '礼俗'], '汴京街市、节令、饮食和宫廷仪式', '城市记忆如何通过声音、食物和人流保存下来', '按春日游观、夜市和节庆重建城市节奏'),
    ('wang-shifu-xixiang', 'wang-shi-fu', '西厢记', 'drama', '杂剧', '元', 'zh', None, ['爱情', '婚姻'], '莺莺与张生在寺院、书信和阻隔中相爱', '婚姻制度和个人情感怎样在舞台上反复谈判', '把红娘的机智与崔母的礼法并读'),
    ('guan-hanqing-dou-e', 'zh-c986670440', '窦娥冤', 'drama', '杂剧', '元', 'zh', None, ['正义', '女性'], '窦娥遭诬、受刑和死后显灵', '一个被冤枉的人如何把私人痛苦变成公共正义', '留意三桩誓愿怎样改变舞台的时间和空间'),
    ('tang-xianzu-mudan', 'tang-xian-zu', '牡丹亭', 'drama', '传奇', '明', 'zh', None, ['爱情', '梦境'], '杜丽娘因梦生情、死而复生并追求婚姻', '梦境为何能成为女性重新命名自身欲望的空间', '比较游园、惊梦和幽媾的舞台转折'),
    ('li-yu-xianqing', 'zh-7582f7db48', '闲情偶寄', 'essay', '生活论著', '清', 'zh', None, ['审美', '生活'], '戏曲、园林、器玩、饮食和居家趣味', '日常设计如何连接身体经验与审美判断', '从声容、居室和饮馔三部分看生活的戏剧性'),
    ('hong-sheng-changsheng', 'zh-bd72f6ded9', '长生殿', 'drama', '传奇', '清', 'zh', None, ['爱情', '历史'], '唐明皇与杨贵妃的爱情、兵变和追忆', '宫廷爱情如何在历史兴亡中变成幸存者的幻梦', '把密誓、惊变和闻铃三折相互照看'),
    ('kong-shangren-taohua', 'zh-82ef85a3e3', '桃花扇', 'drama', '传奇', '清', 'zh', None, ['历史', '爱情'], '侯方域、李香君与南明覆亡', '个人情感怎样被一座城市和一个王朝的覆灭重新解释', '从香君血溅扇面读到结尾的出家'),
    ('feng-menglong-yushi', 'zh-a169c03ffc', '喻世明言', 'story', '话本小说集', '明', 'zh', None, ['社会', '婚姻'], '商人、士人、妇女和市井奇闻', '市民叙事如何让道德判断和欲望交易同时出现', '挑选婚姻、经商与报应故事比较叙述口吻'),
    ('feng-menglong-jingshi', 'zh-a169c03ffc', '警世通言', 'story', '话本小说集', '明', 'zh', None, ['社会', '语言'], '历史故事、爱情传奇和市民生活', '劝诫性的题名怎样容纳复杂的人情与偶然', '留意说书人如何在关键处暂停评论'),
    ('feng-menglong-xingshi', 'zh-a169c03ffc', '醒世恒言', 'story', '话本小说集', '明', 'zh', None, ['家庭', '社会'], '婚姻、家庭、行旅和士人际遇', '恒常的伦理判断为何总被具体生活打断', '比较家庭内部和市井社会两类冲突'),
    ('ling-mengchu-chuke', 'zh-fba2218548', '初刻拍案惊奇', 'story', '拟话本小说集', '明', 'zh', None, ['欲望', '社会'], '商贾、婚姻、奇案与因果', '“拍案惊奇”的惊奇如何揭出日常秩序的不稳定', '按奇案、商旅和男女关系分组阅读'),
    ('ling-mengchu-erke', 'zh-fba2218548', '二刻拍案惊奇', 'story', '拟话本小说集', '明', 'zh', None, ['欲望', '社会'], '世情、婚姻、官场与奇闻', '重复的传奇模式如何产生新的讽刺效果', '对读同类题材中不同的结局安排'),
    ('li-rüzhen-jinghua', 'zh-88f0432784', '镜花缘', 'novel', '长篇小说', '清', 'zh', None, ['女性', '讽刺'], '海外奇国、才女选试和对制度的寓言式反转', '奇幻旅行如何把性别、礼俗和科举制度变成可见的讽刺', '从女儿国、两面国和才女大会开始'),
    ('liu-e-laocan', 'zh-279d9cd000', '老残游记', 'novel', '长篇小说', '清', 'zh', None, ['社会', '旅行'], '游医老残沿黄河行旅，见识官场、民生和地方灾难', '旅行者的见闻如何揭开地方治理的结构性问题', '比较白妞说书与黄河治水两段的声音'),
    ('wu-jianren-er-shi', 'zh-33b65805f1', '二十年目睹之怪现状', 'novel', '长篇小说', '清', 'zh', None, ['社会', '讽刺'], '主人公回望二十年间官场、商业和家庭的怪现状', '“目睹”如何把个人经历变成社会观察的镜头', '按官场、商场和家庭三个空间追踪叙述者'),
    ('li-baojia-guanchang', 'zh-99c2c6fb9f', '官场现形记', 'novel', '长篇小说', '清', 'zh', None, ['权力', '讽刺'], '官僚、幕僚和地方势力在一连串官场事件中周旋', '讽刺小说如何让制度性腐败通过人物口头禅显形', '留意升迁、宴饮和公文之间的相互转换'),
    ('ding-ling-shafei', 'zh-d5301dd82a', '莎菲女士的日记', 'story', '中篇小说', '现代', 'zh', None, ['女性', '心理'], '少女莎菲在病中日记里记录爱情、身体和自我判断', '女性的自我书写怎样抵抗被他人定义', '比较日记中的自白与对男性的观察'),
    ('ding-ling-sanggan', 'zh-d5301dd82a', '太阳照在桑干河上', 'novel', '长篇小说', '现代', 'zh', None, ['土地', '社会'], '土改时期的乡村在土地、家庭和人际关系的重新分配中变化', '社会制度变化如何进入村庄的日常情感', '沿土地分配、家庭冲突和公共会议阅读'),
    ('liang-shiqiu-yashe', 'zh-c4c1d23283', '雅舍小品', 'essay', '散文集', '现代', 'zh', None, ['生活', '幽默'], '居所、饮食、读书和人情在轻松而有分寸的散文中展开', '幽默如何把困顿的日常转成可反复咀嚼的经验', '读“雅舍”空间和食物篇中的自嘲'),
    ('zhu-guangqian-tanmei', 'zh-e66d74f72c', '谈美', 'essay', '美学随笔', '现代', 'zh', None, ['审美', '文学批评'], '从欣赏、创造、悲剧和人生谈艺术经验', '美感教育如何改变人观看世界和自己的方式', '把“慢慢走，欣赏啊”与悲剧观念并读'),
    ('fu-lei-jiashu', 'zh-332187d7d0', '傅雷家书', 'essay', '书信集', '现当代', 'zh', None, ['家庭', '教育'], '写给子女的书信谈艺术、做人、学业和远行', '家书如何在亲密关系中同时承担教育与自我反省', '比较谈音乐、礼仪和情绪的几类书信'),
    ('fei-xiaotong-xiangtu', 'zh-720d91b794', '乡土中国', 'essay', '社会学随笔', '现当代', 'zh', None, ['社会', '礼俗'], '从差序格局、乡土本色和礼治秩序观察中国乡村社会', '社会关系如何通过称谓、空间和习惯组织起来', '对读“差序格局”和“无讼”两章'),
    ('liang-sicheng-jianzhu', 'zh-9e7e4ea867', '中国建筑史', 'essay', '建筑史论', '现当代', 'zh', None, ['建筑', '历史'], '从木构、城市、宫殿和园林梳理中国建筑的形制与观念', '建筑形式怎样承载制度、礼俗和审美记忆', '先看木构体系，再看城市与宫殿的关系'),
    ('li-juan-wo-de-altay', 'zh-5e4de8629e', '我的阿勒泰', 'essay', '散文集', '当代', 'zh', None, ['自然', '迁徙'], '北疆牧场、亲人、牲畜和季节在清澈的散文中相互照应', '地方经验如何在迁徙和现代生活之间保留自身节奏', '沿牧场、家庭和远行三条线索读'),
    ('zhang-wei-guchuan', 'zh-55eaaea7b6', '古船', 'novel', '长篇小说', '当代', 'zh', None, ['家族', '土地'], '北方小镇三代人的家族、土地和时代记忆交织成一条长河', '家族史如何成为理解地方社会变迁的入口', '比较三代人的土地观与叙事声音'),
    ('han-shaogong-maqiao', 'zh-f7f9111c45', '马桥词典', 'novel', '长篇小说', '当代', 'zh', None, ['语言', '乡土'], '一个乡村的词语、人物和故事组成地方社会的词典式叙事', '语言差异如何保存地方经验并挑战标准叙述', '按词条跳读，再回到人物关系的长线'),
    ('liu-xinwu-zhonggulou', 'zh-470afca875', '钟鼓楼', 'novel', '长篇小说', '当代', 'zh', None, ['城市', '家庭'], '北京一座钟鼓楼附近的婚礼和一天生活牵出多组人物', '城市更新之前的共同生活如何被时间切成不同阶层', '沿婚礼、胡同和家庭三种空间移动'),
    ('lu-wenfu-meishijia', 'zh-61aac5c567', '美食家', 'novel', '长篇小说', '当代', 'zh', None, ['饮食', '城市'], '扬州饮食、人物性情和地方社会围绕一位美食家展开', '味觉如何成为地方记忆与阶层关系的隐秘语言', '把宴席、家常菜和人物选择并读'),
    ('deng-youmei-nawu', 'zh-685d398f25', '那五', 'story', '中篇小说', '当代', 'zh', None, ['城市', '幽默'], '老北京人物那五在市井生活和时代变动中维持自己的体面', '一个边缘人物如何让城市的旧秩序显出裂缝', '从绰号、街巷和人物自尊读起'),
    ('aceng-qi-wang', 'zh-7ff964969f', '棋王', 'story', '中篇小说', '当代', 'zh', None, ['成长', '城市'], '知青生活、棋局和饥饿经验在王一生身上相互纠缠', '技艺如何在匮乏中成为一种精神秩序', '比较棋局的计算和人物的沉默'),
    ('aceng-shuwang', 'zh-7ff964969f', '树王', 'novel', '中篇小说', '当代', 'zh', None, ['自然', '劳动'], '林区伐木、古树和人的命运形成冲突', '自然的时间如何抵抗短期的生产逻辑', '把古树、山林和人的身体并读'),
    ('han-shaogong-bababa', 'zh-f7f9111c45', '爸爸爸', 'story', '中篇小说', '当代', 'zh', None, ['乡土', '语言'], '山地村落、口语和神话式叙事共同构成一个难以翻译的世界', '方言和传说如何改变小说的时间感与因果关系', '听重复称谓和口头叙事的节奏'),
    ('zong-pu-ziteng', 'zh-ef1da1f02c', '紫藤萝瀑布', 'essay', '写景散文', '现当代', 'zh', None, ['自然', '时间'], '一树紫藤让作者从个人创伤回到生命的持续与更新', '自然景物如何承接个人记忆并打开新的时间尺度', '比较花的盛衰和人的停滞、前行'),
    ('ding-ling-ri-guang', 'zh-d5301dd82a', '莎菲女士的日记·补读', 'essay', '作家日记', '现代', 'zh', None, ['女性', '心理'], '以作家日记与同时代女性书写为线索回看莎菲形象', '日记体如何把虚构人物和真实自我放在张力中', '对读日记的私语与小说的公共发表'),
    ('ye-shengtao-daocao', 'zh-d17a220534', '稻草人', 'story', '童话集', '现代', 'zh', None, ['社会', '童真'], '稻草人站在田野里看见农人的困苦、孩子和小动物的命运', '童话的拟人形式如何承载对社会不公的观察', '从稻草人的“看见”读到它不能行动的结局'),
    ('ye-shengtao-nih uan', 'zh-d17a220534', '倪焕之', 'novel', '长篇小说', '现代', 'zh', None, ['教育', '成长'], '知识青年倪焕之在教育理想、爱情和时代变动中不断调整方向', '教育理想如何在社会现实中遭遇具体的人和制度', '比较学校、家庭和公共运动三个场景'),
    ('fei-ming-qiao', 'zh-304abe3ca4', '桥', 'story', '短篇小说集', '现代', 'zh', None, ['乡土', '语言'], '江南村镇、男女情感和日常风物以诗化而疏淡的笔调展开', '小说语言如何在叙事和抒情之间保持悬置', '读桥、河流和人物对话的间隔'),
]

foreign = [
    ('mori-ogai-maihime','mori-ogai','舞姬','story','中篇小说','1889','ja','舞姫',['爱情','身份'],'留学生、舞女与归国选择','个人感情如何被国家和职业身份重新安排','比较柏林生活与归国后的自我辩解'),
    ('higuchi-takekurabe','higuchi-ichiyo','比肩','story','短篇小说','1895','ja','たけくらべ',['成长','女性'],'东京下町少女们的成长、阶层和初恋','青春如何在阶层与性别秩序中提前结束','沿节庆、街区和离开的少年读'),
    ('kobo-abe-sunaonna','kobo-abe','砂女','novel','长篇小说','1962','ja','砂の女',['荒诞','自由'],'昆虫研究者被困沙穴，被迫与砂和日常劳动相处','失去出口之后，人的自由会变成什么','把铲砂、取水和观察时间并读'),
    ('yoko-ogawa-hakase','yoko-ogawa','博士的爱人','novel','长篇小说','2003','ja','博士の愛した数式',['家庭','记忆'],'失去新记忆的数学家、女管家和孩子以数字建立关系','记忆有限时，关系如何借助重复与照料延续','从数字、便签和棒球三种记忆媒介读'),
    ('tanizaki-sasameyuki','junichiro-tanizaki','细雪','novel','长篇小说','1948','ja','細雪',['家庭','礼俗'],'大阪四姐妹在婚姻、季节和家族衰变中生活','家族仪式如何遮掩又暴露时代变化','沿四姐妹的婚事和季节场景阅读'),
    ('miyazawa-ginga','kenji-miyazawa','银河铁道之夜','story','童话小说','1934','ja','銀河鉄道の夜',['死亡','友谊'],'少年在银河列车上与朋友旅行，沿途遇见死亡、牺牲和星辰','童话如何把失去写成一场可同行的旅程','比较车站、鸟捕手和终点站的意象'),
    ('yuko-tsushima-child','yuko-tsushima','寂寞的孩子','novel','长篇小说','1978','ja','寂しい子ども',['女性','家庭'],'单亲母亲和孩子在城市生活中寻找不稳定的亲密','照料关系如何同时带来自由与疲惫','把母亲的工作、居所和孩子的游戏并读'),
    ('takiji-kanikosen','takiji-kobayashi','蟹工船','novel','中篇小说','1929','ja','蟹工船',['劳动','阶层'],'远洋加工船上的工人面对恶劣劳动和集体压迫','共同劳动如何转化为集体行动','从船舱、工资和罢工的空间变化读'),
    ('yuriko-nobuko','yuriko-miyamoto','伸子','novel','长篇小说','1928','ja','伸子',['女性','成长'],'青年女性在婚姻、写作和社会运动之间寻找自己的生活方式','女性知识分子的公共选择如何进入亲密关系','比较家庭谈话与社会行动的语气'),
    ('mulk-raj-untouchable','mulk-raj-anand','不可接触者','novel','长篇小说','1935','en','Untouchable',['阶层','劳动'],'清扫工巴卡在一天之内经历侮辱、欲望和短暂的希望','一个人的身体如何成为社会等级的现场','按一天的时间线读羞辱、偶遇和演说'),
    ('rknarayan-guide','r-k-narayan','指导者','novel','长篇小说','1958','en','The Guide',['身份','城市'],'铁路小镇上的罗朱从导游、囚犯到被误认的圣人','身份是自己选择的，还是由他人不断投射的','比较罗朱讲述自己的过去和村民的想象'),
    ('amitav-glass-palace','amitav-ghosh','玻璃宫','novel','长篇小说','2000','en','The Glass Palace',['殖民','家族'],'缅甸、印度和马来半岛几代人的家族史跨越殖民战争','家族记忆如何承受帝国边界和流亡','沿木材、军队和家庭照片的移动读'),
    ('kiran-inheritance','kiran-desai','失落的传承','novel','长篇小说','2006','en','The Inheritance of Loss',['迁徙','家庭'],'喜马拉雅山地、移民家庭和政治运动彼此交错','全球流动为何同时带来机会和失根','比较山地宅院与纽约餐馆的生活节奏'),
    ('arundhati-ministry','arundhati-roy','极端快乐的事','novel','长篇小说','2017','en','The Ministry of Utmost Happiness',['社会','迁徙'],'克什米尔、德里和边缘群体的命运在多线叙事中相遇','破碎的共同体如何保存照料和抵抗','从墓园、城市和战争三个空间入手'),
    ('pramoedya-bumi','pramoedya-ananta-toer','人性的土地','novel','长篇小说','1980','id','Bumi Manusia',['殖民','成长'],'青年明克在荷属东印度的学校、庄园和法庭中成长','教育和爱情如何被殖民法律重新规定','比较学校知识、母亲权威和法庭判决'),
    ('jose-rizal-noli','jose-rizal','社会毒瘤','novel','长篇小说','1887','es','Noli Me Tángere',['殖民','社会'],'菲律宾青年回国后面对教会、殖民官僚和家族旧怨','个人归乡如何揭出殖民社会的层级','沿家庭、学校和教会三条线索读'),
    ('eka-kurniawan-beauty','eka-kurniawan','美丽，亦或哀愁','novel','长篇小说','2002','id','Cantik Itu Luka',['家族','历史'],'四代女性和地方传说把印尼历史、暴力与魔幻现实揉在一起','家族神话如何承受殖民、战争和政治暴力','比较家族谱系与鬼魂传说'),
    ('nguyen-du-kim-vankieu','nguyen-du','金云翘传','poetry','叙事长诗','1820','vi','Truyện Kiều',['爱情','家庭'],'翠翘在家庭、买卖、婚姻和流离中反复失去与重获命运','才情和女性身体为何成为家族债务的抵押','沿卖身、漂泊和重逢的曲折读'),
    ('tan-twan-eng-garden','tan-twan-eng','夕雾花园','novel','长篇小说','2012','en','The Garden of Evening Mists',['历史','回忆'],'马来亚法官在茶园与日本园艺师之间回望战争创伤','园林如何保存无法公开说出的历史','比较园艺、纹身和审判三个记忆层次'),
    ('tayeb-season','tayeb-salih','北迁季节','novel','中篇小说','1966','ar','Season of Migration to the North',['迁徙','身份'],'苏丹村庄的叙述者回到家乡，面对一个在英国生活过的神秘邻人','跨文化旅行如何留下难以调和的自我分裂','比较河流、村庄和伦敦的叙述视角'),
    ('ghassan-men-sun','ghassan-kanafani','阳光下的人们','novel','中篇小说','1962','ar','رجال في الشمس',['迁徙','战争'],'三位巴勒斯坦难民试图穿越沙漠寻找工作和出路','流亡者为何在最接近目的地时失去声音','把水罐、卡车和边境时间并读'),
    ('sadegh-blind-owl','sadegh-hedayat','盲猫','novel','中篇小说','1937','fa','بوف کور',['梦境','孤独'],'叙述者在梦、病和重复的房间中追逐一个无法解释的女人','现代孤独如何把现实变成无法逃出的幻觉','比较影子、酒瓶和窗户的重复意象'),
    ('simin-savushun','simin-daneshvar','萨瓦什恩','novel','长篇小说','1969','fa','سووشون',['家庭','殖民'],'二战时期伊朗南部家庭面对外国军队、粮食和地方权力','家庭伦理怎样在占领和饥荒中变成政治判断','沿婚礼、粮仓和葬礼的变化读'),
    ('yasar-ince-memed','yasar-kemal','瘦穆斯塔法','novel','长篇小说','1955','tr','İnce Memed',['土地','正义'],'安纳托利亚青年因地主压迫走上逃亡与反抗之路','地方英雄如何从个人复仇转为共同体正义','比较山地、村庄和传说中的穆斯塔法'),
    ('orhan-my-name','orhan-pamuk','我的名字叫红','novel','长篇小说','1998','tr','Benim Adım Kırmızı',['艺术','身份'],'奥斯曼细密画师在谋杀、爱情和绘画争论中讲述自己的故事','艺术风格的冲突为何会变成身份和权力的冲突','按不同叙述者和绘画观念交替阅读'),
    ('wole-death-king','wole-soyinka','死亡与国王的马夫','drama','戏剧','1975','en','Death and the King’s Horseman',['礼俗','殖民'],'约鲁巴葬礼仪式被殖民官员打断，个人责任与文化秩序相撞','文化误读如何造成无法挽回的悲剧','比较仪式、鼓声和殖民官僚的语言'),
    ('ngugi-petals','ngugi-wa-thiongo','血色花瓣','novel','长篇小说','1977','en','Petals of Blood',['殖民','社会'],'肯尼亚独立后四个人物在新经济秩序中重新面对旧压迫','政治独立为何没有自动带来社会正义','沿学校、工厂和村庄的变化读'),
    ('mariama-so-long','mariama-ba','如此漫长的信','novel','中篇小说','1979','fr','Une si longue lettre',['女性','家庭'],'塞内加尔女性在朋友来信中回顾婚姻、丧夫和自我选择','书信如何让私人哀悼成为女性共同的社会批评','比较两段婚姻经历和信中停顿'),
    ('ousmane-gods-wood','ousmane-sembene','上帝的木头','novel','长篇小说','1960','fr','Les Bouts de bois de Dieu',['劳动','殖民'],'铁路工人罢工及其家属在塞内加尔和马里之间形成集体行动','工人运动如何改变性别分工和社区关系','沿罢工、步行和妇女行动读'),
    ('mia-sleepwalkers','mia-couto','梦游者之地','novel','长篇小说','1992','pt','Terra Sonâmbula',['战争','梦境'],'莫桑比克内战中的老人和男孩在公路、日记与梦境中同行','战争如何让记忆和现实互相替代','比较日记里的故事和路上的现实'),
    ('nadine-july','nadine-gordimer','七月的人民','novel','长篇小说','1981','en','July’s People',['殖民','家庭'],'南非白人家庭在革命和逃亡中依靠曾经的仆人七月生活','权力崩塌后，家庭关系如何暴露出旧制度的依赖','比较语言、钥匙和汽车三种权力象征'),
    ('sandor-embers','sandor-marai','烛烬','novel','中篇小说','1942','hu','A gyertyák csonkig égnek',['友情','回忆'],'两位老友在漫长分离后重逢，以一夜谈话追问背叛','记忆是否能在真相到来前维持一段关系','把宴席、森林和军队往事的时间层次拆开'),
    ('magda-katalin','magda-szabo','卡塔琳街','novel','长篇小说','1969','hu','Katalin utca',['家庭','历史'],'三户邻居的孩子在战争、占领和多年后的生活中彼此牵连','历史暴力如何进入童年记忆和邻里关系','比较街道、房屋和死者的视角'),
    ('danilo-hourglass','danilo-kis','沙漏','novel','长篇小说','1972','sr','Peščanik',['记忆','家庭'],'叙述者在碎片化时间里重构父亲、战争和失踪的家族','记忆为什么只能以碎片抵达','沿钟表、车站和父亲的信件反复回读'),
    ('ivo-drina','ivo-andric','德里纳桥','novel','长篇小说','1945','sh','Na Drini ćuprija',['历史','战争'],'一座桥连接波斯尼亚数百年的宗教、帝国与普通生活','建筑如何成为跨越集体创伤的记忆装置','按桥的修建、战争和居民故事读'),
    ('dubravka-museum','dubravka-ugresic','博物馆无条件投降','essay','散文集','1997','hr','Muzej bezuvjetne predaje',['回忆','迁徙'],'流亡者在照片、博物馆和日常碎片中保存失去的城市','离开故乡后，记忆如何变成可携带的展览','比较照片、物件和梦的叙述'),
    ('georgi-time-shelter','georgi-gospodinov','时间避难所','novel','长篇小说','2020','bg','Времеубежище',['时间','历史'],'一所为失忆者设计的诊所逐渐变成欧洲集体怀旧的政治舞台','怀旧何时从疗愈变成公共危险','从房间年代布置读到公投和战争'),
    ('krasznahorkai-satantango','laszlo-krasznahorkai','撒旦探戈','novel','长篇小说','1985','hu','Sátántangó',['荒诞','乡土'],'废弃农庄里的人们等待一个似乎能带来救赎的归来者','共同体为何反复把希望交给操纵者','按探戈的回环结构阅读不同人物的等待'),
    ('karel-rur','karel-capek','罗素姆万能机器人','drama','戏剧','1920','cs','R.U.R.',['技术','劳动'],'人工制造的人形工人最终反抗制造他们的企业和人类','劳动、技术和“人”的定义如何互相改写','比较实验室、工厂和最后一幕的词语变化'),
    ('jon-fosse-morning','jon-fosse','早晨与夜晚','novel','中篇小说','2000','no','Morgon og kveld',['死亡','家庭'],'一个人的出生与死亡被压缩成两段极简而反复的意识流','时间如何在生命的开端与终点失去直线形状','注意重复句式和声音的渐变'),
    ('knut-hunger','knut-hamsun','饥饿','novel','长篇小说','1890','no','Sult',['孤独','城市'],'贫困写作者在城市里靠自尊、幻觉和偶遇维持生活','饥饿如何改变感知、语言和道德判断','沿衣物、稿纸和街道的变化读'),
    ('sigrid-kristin','sigrid-undset','克里斯汀·拉夫兰斯女儿','novel','长篇小说','1920','no','Kristin Lavransdatter',['女性','家庭'],'中世纪挪威女性的一生在爱情、婚姻、宗教和家庭责任之间展开','女性的选择如何被信仰和社会结构同时塑形','按婚前、婚后和晚年三段阅读'),
    ('halldor-independent','halldor-laxness','独立的人','novel','长篇小说','1934','is','Sjálfstætt fólk',['土地','家庭'],'冰岛农民坚持拥有自己的土地，却在贫困、家庭和自然中反复受挫','独立的理想为何会变成对亲人的伤害','比较牧场、债务和父女关系'),
    ('karen-seven-gothic','karen-blixen','七个哥特故事','story','短篇小说集','1934','da','Seven Gothic Tales',['爱情','身份'],'贵族、旅行者和幽灵在哥特式故事中交换身份与秘密','讲故事本身如何成为逃离现实的社交仪式','挑选不同叙述者比较其隐瞒方式'),
    ('robert-jakob','robert-walser','雅各布·冯·贡滕','novel','中篇小说','1909','de','Jakob von Gunten',['教育','身份'],'少年进入仆人学校，在服从、幻想和自我观察之间生活','主动服从是否也可能是一种反抗形式','把日记式短章与学校规训并读'),
    ('max-stiller','max-frisch','施蒂勒','novel','长篇小说','1954','de','Stiller',['身份','记忆'],'一个男人否认自己的身份，周围人却不断用记忆把他召回','身份是自我叙述还是他人证词共同制造的','比较“我不是斯蒂勒”和他人回忆的冲突'),
    ('stefan-chess','stefan-zweig','象棋的故事','story','中篇小说','1942','de','Schachnovelle',['战争','心理'],'船上的棋局让一位流亡者重新面对囚禁时期的心理创伤','精神抵抗如何同时救人又留下伤口','比较棋局、隔离和记忆碎片'),
    ('hermann-wolf','hermann-hesse','荒原狼','novel','长篇小说','1927','de','Der Steppenwolf',['孤独','荒诞'],'中年知识分子在自我分裂、城市孤独和魔术剧场之间寻找出口','自我是否只有一个稳定的形状','从序言、手稿和魔术剧场的层次读'),
    ('thomas-death-venice','thomas-mann','魂断威尼斯','novel','中篇小说','1912','de','Der Tod in Venedig',['审美','欲望'],'作家在威尼斯旅馆中凝视少年之美，城市与瘟疫逐渐逼近','审美凝视何时转成失控的欲望','比较海滩、旅馆和城市瘟疫的景观'),
    ('pessoa-disquiet','fernando-pessoa','惶然录','essay','散文诗集','1982','pt','Livro do Desassossego',['孤独','语言'],'不安的叙述者在办公室、街道和梦中记录不断分裂的自我','碎片化写作怎样成为一种生活形式','按片段中的城市、天气和职业重复阅读'),
    ('calvino-baron','italo-calvino','树上的男爵','novel','长篇小说','1957','it','Il barone rampante',['自由','家庭'],'少年柯希莫爬上树生活，以新的高度观察家族和社会','离开地面是否能获得更自由也更孤独的生活','比较树上的视角与地面政治'),
    ('machado-bras-cubas','machado-de-assis','布拉斯·库巴斯死后的回忆','novel','长篇小说','1881','pt','Memórias Póstumas de Brás Cubas',['讽刺','死亡'],'死者以幽默、跳跃和自我拆穿的方式回顾一生','死亡为何让叙述者获得嘲笑社会的自由','留意墓中叙述、跳章和对读者的直接讲话'),
    ('graciliano-vidas-secas','graciliano-ramos','干涸的生活','novel','长篇小说','1938','pt','Vidas Secas',['贫困','土地'],'旱地上的一家人和一条狗在迁徙、沉默与短暂希望之间求生','贫困如何限制语言、想象和家庭关系','比较人物与狗的意识段落'),
    ('joao-rosa-sertões','joao-guimaraes-rosa','大荒地','novel','长篇小说','1956','pt','Grande Sertão: Veredas',['语言','暴力'],'巴西内地的骑士、契约和爱情以极具创造性的语言展开','语言实验如何改变关于暴力和命运的叙述','把河流、枪和魔鬼三个意象贯穿阅读'),
    ('onetti-shipyard','juan-carlos-onetti','造船厂','novel','长篇小说','1961','es','El astillero',['荒诞','劳动'],'破败造船厂里的重返者靠一套虚假的经营计划维持希望','工作和制度的空壳为何仍能支配人的生活','比较账本、废墟和人物自我说服'),
    ('quiroga-anaconda','horacio-quiroga','蟒蛇','story','短篇小说集','1921','es','Anaconda',['自然','死亡'],'热带森林中的动物、工人和疾病互相追逐，生命随时转向危险','自然并非背景，而是具有自身意志的叙述者','比较动物故事和人的冒险故事'),
    ('galeano-open-veins','eduardo-galeano','拉丁美洲被切开的血管','essay','历史随笔','1971','es','Las venas abiertas de América Latina',['殖民','经济思想'],'从矿产、土地和贸易写拉丁美洲的殖民经济史','经济结构如何进入普通人的身体和日常生活','按白银、糖和香蕉三种商品追踪历史'),
    ('cesar-ghosts','cesar-aira','幽灵','novel','中篇小说','1990','es','Los fantasmas',['家庭','城市'],'一家人在新年夜参观尚未完工的公寓，幽灵与建筑同时出现','家庭生活如何在未完成的空间里制造幻觉','比较建筑平面、节庆和幽灵的视线'),
    ('bombal-last-fog','maria-luisa-bombal','最后的雾','novel','中篇小说','1935','es','La última niebla',['女性','梦境'],'婚姻中的女人在雾、梦和一次难以证实的相遇中寻找自己的欲望','记忆与想象能否成为女性抵抗现实的形式','分辨雨夜、旅馆和白马的真实程度'),
    ('sábato-tunnel','ernesto-sabato','隧道','novel','中篇小说','1948','es','El túnel',['孤独','心理'],'画家从监狱中回望一段由凝视、误解和杀人组成的爱情','极端的自我解释为何只能通向孤独','比较画作、窗户和审讯式叙述'),
    ('benedetti-spring','mario-benedetti','休息与假期','novel','长篇小说','1960','es','La tregua',['城市','爱情'],'蒙得维的亚办公室职员在退休前的日常里短暂遇到爱情','平凡生活为何更能显出时间和失去的重量','沿日记日期读工作、家庭和爱情的节奏'),
    ('walcott-omeros','derek-walcott','奥梅罗斯','poetry','史诗','1990','en','Omeros',['殖民','海洋'],'加勒比岛屿的渔民、诗人和殖民历史在现代史诗中交错','史诗形式如何重新书写被殖民者的海洋记忆','比较荷马典故与岛上具体地名'),
    ('selvon-lonely-londoners','sam-selvon','孤独的伦敦人','novel','长篇小说','1956','en','The Lonely Londoners',['迁徙','城市'],'加勒比移民在战后伦敦寻找工作、住房和同伴','城市如何同时承诺自由又制造孤独','比较不同移民的口语和伦敦空间'),
    ('witi-whale','witi-ihimaera','鲸骑士','novel','长篇小说','1987','en','The Whale Rider',['女性','传统'],'毛利少女凯赫在祖先传统与现代村庄之间获得自己的位置','传统能否在女性身上找到新的继承方式','比较鲸、祖父和村庄仪式'),
    ('janet-angels','janet-frame','天使在我桌边','essay','回忆录','1984','en','An Angel at My Table',['成长','教育'],'新西兰作家从乡村童年、误诊和写作道路回望人生','写作如何帮助一个人重建被制度打断的自我','按学校、医院和写作三段读'),
    ('peter-oscar','peter-carey','奥斯卡与露辛达','novel','长篇小说','1988','en','Oscar and Lucinda',['信仰','财富'],'十九世纪澳大利亚的两位边缘人物因玻璃教堂和赌博结伴','信仰、资本与殖民扩张如何共享同一种冒险冲动','比较玻璃、河流和赌局的意象'),
]

def add(spec, foreign=False):
    ident, author_id, title, form, subform, year, language, original_title, topics, focus, question, cue = spec
    path = WORKS / f'{ident}.json'
    if path.exists():
        return False
    author = author_map.get(author_id)
    if not author:
        raise SystemExit(f'unknown author {author_id} for {ident}')
    query_title = original_title or title
    query = urlencode({'q': f'ti:"{query_title}" au:"{author["name"]}"'})
    summary = f'{title}以{focus}为中心，展现作者对人物、社会与时代的观察。'
    work = {
        'id': ident, 'title': title, 'authorId': author_id, 'form': form, 'subform': subform,
        'language': 'zh' if foreign else language, 'originalLanguage': language, 'country': author['country'],
        'era': author['era'], 'yearLabel': year, 'topics': topics, 'mood': 'still', 'mode': 'catalog',
        'summary': summary, 'idea': question + '？', 'reason': f'先从{cue}入手，再看作品如何把{focus}写成具体的人与事。',
        'lines': [], 'translation': [], 'notes': [], 'contents': [focus, '人物关系', '时代背景', '叙事方法'],
        'tocLabel': '阅读线索（本站编写）', 'catalogReason': 'reference',
        'sources': [{'label': f'WorldCat 书目检索 · {query_title}', 'url': f'https://search.worldcat.org/search?{query}', 'detail': f'按作者与题名检索版本和馆藏。{("原作语言为" + language + "，英译版本另见作品页。") if foreign else ""}', 'type': 'reference'}],
        'rights': {'text': '本站提供独立撰写的导读和书目资料，未发布原文或第三方译文。', 'pending': 'both' if foreign and language != 'en' else 'original'},
    }
    if foreign:
        work['originalTitle'] = original_title
        work['aliases'] = [original_title]
        translator, edition = TRANSLATORS.get(language, ('Various translators', 'Collected English translation'))
        work['englishTranslator'] = translator
        work['englishEdition'] = edition
    path.write_text(json.dumps(work, ensure_ascii=False, indent=2) + '\n')
    return True

added = sum(add(spec) for spec in specs)
added += sum(add(spec, True) for spec in foreign)
(CONTENT / 'authors.json').write_text(json.dumps(authors, ensure_ascii=False, indent=2) + '\n')
print(f'added {added} works, authors {len(authors)}')
