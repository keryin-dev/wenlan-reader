from pathlib import Path
import json
from urllib.parse import quote, urlencode

root = Path(__file__).resolve().parents[1]
content = root / 'src' / 'content'
works_dir = content / 'works'
authors = json.loads((content / 'authors.json').read_text())
by_id = {author['id']: author for author in authors}
by_name = {author['name']: author for author in authors}

for raw in Path('/private/tmp/wl-more/authors').read_text().splitlines():
    fields = raw.split('|')
    if len(fields) < 5:
        continue
    author_id, name, era, years, summary, *extra = fields
    if author_id in by_id or name in by_name:
        continue
    country = extra[0] if extra and extra[0] else '中国'
    page = extra[1] if len(extra) > 1 and extra[1] else name
    bio = summary.split('~')
    author = {
        'id': author_id,
        'name': name,
        'country': country,
        'era': era,
        'years': years,
        'summary': bio[0],
        'bio': bio,
        'timeline': [{'year': era, 'text': bio[-1]}],
        'sources': [{'label': f'人物资料 · {name}', 'url': f'https://zh.wikipedia.org/wiki/{quote(page.replace(" ", "_"))}'}],
    }
    if len(extra) > 2 and extra[2]:
        author['chineseName'] = extra[2]
    if len(extra) > 3 and extra[3]:
        author['originalName'] = extra[3]
    authors.append(author)
    by_id[author_id] = author
    by_name[name] = author

items = [
    ('zhuang-zi-xiaoyao', '庄子', '逍遥游', '哲理散文', '战国', '哲思 想象 自由', '从鲲鹏、蜩鸠、列子御风到无所凭借的至人，文章不断改变观察事物大小的尺度。', '自由是否意味着摆脱一切凭借，还是换一种与万物相处的方式？', '把小知与大知、远游与近地的几组对照并读，观察寓言如何先夸张再反转。', ['鲲鹏南游', '小大之辩', '列子御风', '无所凭借']),
    ('zhuang-zi-yangsheng', '庄子', '养生主', '哲理散文', '战国', '哲思 技术 人生', '庖丁解牛、右师独足、泽雉与秦失吊老聃几段寓言，共同谈人在变化中的自处。', '顺应事物的纹理，怎样同时成为技术、伦理和保全生命的办法？', '从庖丁十九年刀刃若新读到最后的薪火相传，留意“有间”与“无穷”怎样相接。', ['庖丁解牛', '右师独足', '泽雉樊笼', '秦失吊老聃']),
    ('xunzi-quanxue-batch', '荀子', '劝学', '论说文', '战国', '学习 礼俗 品格', '从青出于蓝、木受绳、积土成山到君子结于一，文章把学习写成持续的工夫。', '天资、环境与反复实践各自怎样塑造一个人的能力？', '把登高借风、骐骥驽马、锲而不舍三组比喻排在一起，听出论证的节奏。', ['青出于蓝', '登高借风', '积土成山', '锲而不舍']),
    ('jia-yi-diao-quyuan', '贾谊', '吊屈原赋', '辞赋', '西汉', '品格 离愁 历史', '贾谊渡湘水凭吊屈原，从楚国贤圣倒置的现实写到远离浊世的选择。', '自伤身世的悼文，如何借古人的遭际重新判断当下？', '先读序中的“因以自谕”，再看辞中凤凰、麒麟和吞舟之鱼的比喻。', ['渡湘吊屈', '贤圣倒置', '凤凰远逝', '吞舟之鱼']),
    ('zhang-heng-guitian', '张衡', '归田赋', '辞赋', '东汉', '归隐 田园 自由', '张衡由仕途未遇写到仲春游赏、弹琴读书与归返蓬庐的愿望。', '辞去功名的决定怎样在自然景物和日常技艺中获得形状？', '从“徒临川以羡鱼”读到“纵心于物外”，追踪水、鸟、琴和书的次序。', ['仕途未遇', '仲春物候', '游猎与自警', '蓬庐读书']),
    ('cao-pi-yange', '曹丕', '燕歌行', '乐府诗', '曹魏', '相思 离别 女性', '两首《燕歌行》一写秋夜思妇，一写山川阻隔与久别难眠，是现存早期完整七言诗的重要作品。', '七言诗的连续用韵，怎样承载思妇独守和游子漂泊的时间感？', '对读“明月皎皎照我床”和“耿耿伏枕不能眠”，听同一夜色如何改变人物的位置。', ['秋风思妇', '明月牵牛', '山川漫漫', '东西步行']),
    ('cao-pi-dianlun-lunwen', '曹丕', '典论·论文', '文学评论', '曹魏', '文学批评 修辞 身份', '曹丕讨论文人相轻、文体差异、文章之气与文章不朽，把建安文人的创作经验写成早期文论。', '文章的价值来自才性、体裁、气质还是时间留下的声名？', '把“文非一体”与“文章经国之大业”连读，辨认分类和判断之间的张力。', ['建安七子', '文体四科', '文以气为主', '文章不朽']),
    ('cao-zhi-luoshen', '曹植', '洛神赋', '辞赋', '曹魏', '爱情 想象 离别', '渡洛川时遇见宓妃，神人相悦又因礼法与道路不同而终归两隔。', '神女的美与不可相守的距离，怎样由铺陈、对话和送别共同写出？', '从“翩若惊鸿”一路读到神车离去，留意视觉描写何时转成无法挽回的时间。', ['洛川初见', '神女形貌', '人神道殊', '怅望归路']),
    ('cao-zhi-baima', '曹植', '白马篇', '乐府诗', '曹魏', '家国 侠义 战乱', '白马游侠从西北驰骋、精于骑射写到投身国难、视死如归。', '个人的勇武怎样被放入国家危难与家庭牵挂之间？', '把中段的骑射动作与末尾的“父母且不顾”对照，观察英雄形象的代价。', ['白马驰骋', '弓矢骑射', '边城警急', '捐躯赴难']),
    ('wang-an-shi-shangzhongyong', '王安石', '伤仲永', '散文', '北宋', '教育 成长 家庭', '方仲永幼时才思敏捷，却因父亲逐利而失去学习机会，最终泯然众人。', '天赋、教育和家庭选择之间，谁真正决定一个人的成长？', '把五岁、十二三岁和七年后的三次见闻排成时间线，再看“受于人者不至”的判断。', ['幼年作诗', '父利其然', '才能衰退', '受于人者']),
    ('lu-you-shufen', '陆游', '书愤', '组诗', '南宋', '家国 历史 坚守', '《书愤》五首反复写北望中原、报国无门和老而未衰的孤忠。', '个人未酬的壮志，如何在历史人物和山河记忆中延续？', '以“早岁那知世事艰”和“死去犹能作鬼雄”为两端，比较五首诗的时间跨度。', ['中原北望', '楼船铁马', '出师一表', '孤忠鬼雄']),
    ('gui-youguang-xiangji', '归有光', '项脊轩志', '记', '明', '家庭 回忆 居所', '一间旧阁子承载修葺、读书、祖母勉励、妻子相伴和树木成长的家族记忆。', '空间如何把已经离去的人重新带回日常生活？', '沿着门、窗、庭院和枇杷树移动，辨认喜与悲在同一间屋子里的转换。', ['旧阁修葺', '祖母执笏', '妻子问古事', '枇杷树']),
    ('yuan-mei-jimei', '袁枚', '祭妹文', '祭文', '清', '亲情 哀悼 回忆', '袁枚追祭三妹素文，从童年同读、婚姻遭际、病中相守写到葬后无尽的疑问。', '私人书信般的祭文，怎样把琐碎往事变成无法替代的证词？', '找出文中反复出现的“汝”与“予”，听叙述者如何在责悔、回忆和问天之间移动。', ['童年同读', '婚姻遭际', '病中诀别', '羊山祭葬']),
]

def get_author_id(name):
    return by_name[name]['id']

existing = {path.stem for path in works_dir.glob('*.json')}
added = 0
for work_id, author, title, subform, era, topics, summary, idea, reason, contents in items:
    if work_id in existing:
        continue
    form = 'poetry' if subform in {'乐府诗', '组诗'} else 'essay'
    query = urlencode({'q': f'ti:"{title}" au:"{author}"'})
    work = {
        'id': work_id, 'title': title, 'authorId': get_author_id(author), 'form': form,
        'subform': subform, 'language': 'zh', 'originalLanguage': 'zh', 'country': '中国',
        'era': era, 'yearLabel': era, 'topics': topics.split(), 'mood': 'still', 'mode': 'catalog',
        'summary': summary, 'idea': idea, 'reason': reason, 'lines': [], 'translation': [], 'notes': [],
        'contents': contents, 'tocLabel': '阅读线索（本站编写）', 'catalogReason': 'reference',
        'sources': [{'label': f'WorldCat 书目检索 · {title}', 'url': f'https://search.worldcat.org/search?{query}', 'detail': '按作者与题名检索版本和馆藏。', 'type': 'reference'}],
        'rights': {'text': '本站提供独立撰写的导读和书目资料，未发布正文。', 'pending': 'original'},
    }
    (works_dir / f'{work_id}.json').write_text(json.dumps(work, ensure_ascii=False, indent=2) + '\n')
    added += 1

(content / 'authors.json').write_text(json.dumps(authors, ensure_ascii=False, indent=2) + '\n')
print(f'guides added {added}, authors total {len(authors)}')
