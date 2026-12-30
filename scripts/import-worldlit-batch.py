from pathlib import Path
from urllib.parse import urlencode
import json

root = Path(__file__).resolve().parents[1]
content = root / 'src' / 'content'
works_dir = content / 'works'
authors = json.loads((content / 'authors.json').read_text())
by_id = {author['id']: author for author in authors}
existing = [json.loads(path.read_text()) for path in works_dir.glob('*.json')]
keys = {(work['authorId'], work['title']) for work in existing}

items = [
('virginia-woolf-between-the-acts','virginia-woolf','Between the Acts','novel','长篇小说','1941',['历史','阶层','战乱'],'一场乡村露天剧把英格兰历史、阶层和战争焦虑拼成可演出的记忆。','一场业余演出如何让乡村居民看见自己的历史角色？',['village pageant','audience','radio voices','war shadow']),
('virginia-woolf-three-guineas','virginia-woolf','Three Guineas','essay','政论随笔','1938',['女性','教育','战争'],'女性教育、职业排斥和战争之间的制度联系通过三封募捐来信逐层展开。','女性教育与职业排斥如何共同构成战争社会的权力结构？',['education','professions','patriarchy','war']),
('zora-neale-hurston-mules-men','zora-neale-hurston','Mules and Men','essay','民俗与旅行写作','1935',['族群','语言','社会'],'赫斯顿回到佛罗里达故乡记录故事、劳动歌谣和宗教实践，也反思记录者如何改变口述。','谁拥有民间故事的讲述权，记录者又怎样改变故事？',['Eatonville','work songs','hoodoo','storyteller']),
('zora-neale-hurston-jonahs-gourd-vine','zora-neale-hurston','Jonah’s Gourd Vine','novel','长篇小说','1934',['信仰','家庭','身份'],'宗教演说家的公共声望与家庭生活中的欲望和失序相互冲突。','公共语言获得权威后，能否约束说话者自己的生活？',['John’s rise','church','marriage','family conflict']),
('kate-chopin-bayou-folk','kate-chopin','Bayou Folk','story','短篇小说集','1894',['礼俗','女性','劳动'],'路易斯安那地方故事写习俗、阶层和性别如何限制人物的选择。','地方礼俗如何规定女性能够拒绝、协商或接受什么？',['Creole society','women','labor','custom']),
('charles-chesnutt-marrow-tradition','charles-w-chesnutt','The Marrow of Tradition','novel','长篇小说','1901',['族群','城市','暴力'],'虚构南方城市中的种族暴力通过新闻、家庭和政治秩序蔓延。','谁有权解释一场城市暴力，谁的记忆会被压下？',['Wellington','families','newspaper','racial violence']),
('charles-chesnutt-house-cedars','charles-w-chesnutt','The House Behind the Cedars','novel','长篇小说','1900',['族群','家庭','身份'],'南方兄妹试图越过种族身份边界，爱情和阶层流动随之付出代价。','身份边界如何通过姓名、外表和沉默进入家庭关系？',['passing','family','marriage','identity']),
('sarah-orne-jewett-deephaven','sarah-orne-jewett','Deephaven','novel','长篇小说','1877',['山水','女性','回忆'],'两位年轻女性在缅因海滨小镇的访问、散步和倾听中保存地方共同体记忆。','外来者的倾听如何让小镇日常经验成为文学记忆？',['coastal town','local voices','work','seasons']),
('mary-wilkins-revolt-mother','mary-eleanor-wilkins-freeman','The Revolt of “Mother”','story','短篇小说','1890',['家庭','劳动','女性'],'母亲面对丈夫修建谷仓却迟迟不安排住宅，最终以行动重组家庭空间。','家务劳动和财产安排如何让母亲作出公开反抗？',['barn','house','family labor','confrontation']),
('charlotte-gilman-moving-mountain','charlotte-perkins-gilman','Moving the Mountain','novel','乌托邦小说','1911',['女性','教育','社会'],'百年后的社会改革重新安排女性教育、劳动和家庭。','改革者想象的未来如何暴露当下制度的局限？',['future society','education','work','family']),
('ursula-lathe-heaven','ursula-k-le-guin','The Lathe of Heaven','novel','科幻小说','1971',['梦境','自由','选择'],'梦境能够改写现实后，治疗者的社会蓝图与梦者的非预期后果冲突。','谁有权决定一个更好的世界应当是什么样？',['dreams','therapy','utopia','reality']),
('ursula-word-forest','ursula-k-le-guin','The Word for World Is Forest','novel','科幻小说','1972',['殖民','语言','土地'],'殖民者的语言和开发逻辑改写森林星球原住民的生活与抵抗。','土地观和文明定义如何使殖民暴力显得合理？',['forest world','colonialism','resistance','language']),
('ursula-rocanon','ursula-k-le-guin','Rocannon’s World','novel','科幻小说','1966',['远行','权力','战乱'],'星际旅行者卷入地方盟约、传说和战争，逐渐由观察者变成行动者。','知识和远行是否也带来对地方共同体的责任？',['journey','allied peoples','war','responsibility']),
('octavia-dawn','octavia-e-butler','Dawn','novel','科幻小说','1987',['身份','选择','生存'],'外星接触者提出以失去部分自主为代价重建人类社会。','人类存续能否以牺牲自主权和知情同意为代价？',['awakening','alien contact','consent','survival']),
('octavia-parable-talents','octavia-e-butler','Parable of the Talents','novel','科幻小说','1998',['信仰','家庭','权力'],'劳伦的共同体在宗教政治和制度崩解中遭到摧毁，日记又被女儿编注。','谁有权解释幸存者的记忆和未来共同体？',['Acorn','Earthseed','family','authoritarianism']),
('octavia-bloodchild','octavia-e-butler','Bloodchild and Other Stories','story','短篇小说集','1995',['身体','伦理','选择'],'多篇科幻故事在异种关系、照料、控制和生存协议间追问人的边界。','身体、互惠和依赖如何复杂化人类与异种之间的关系？',['Bloodchild','Amnesty','kinship','consent']),
('ted-exhalation','ted-chiang','Exhalation: Stories','story','科幻小说集','2019',['科学','时间','伦理'],'故事以记忆、机械身体、技术和时间分岔追问人的定义。','技术和时间如何改变选择、记忆与责任的边界？',['Exhalation','software','time','memory']),
('philip-scanner','philip-k-dick','A Scanner Darkly','novel','科幻小说','1977',['身份','监视','心理'],'卧底警员的工作和成瘾使真实姓名与监视身份逐渐无法区分。','制度监视和成瘾如何把人的身份拆成彼此冲突的角色？',['undercover work','surveillance','addiction','identity']),
('philip-palmer','philip-k-dick','The Three Stigmata of Palmer Eldritch','novel','科幻小说','1965',['殖民','信仰','现实'],'商业殖民、幻觉和宗教式信仰争夺火星移民的现实定义权。','商业技术和幻觉如何争夺人们相信的现实？',['Mars','Perky Pat','Chew-Z','reality']),
('ray-fahrenheit','ray-bradbury','Fahrenheit 451','novel','科幻小说','1953',['阅读','记忆','权力'],'禁书社会以娱乐和屏幕消解独立判断，记忆者试图共同保存文学。','禁书制度如何让娱乐取代记忆和判断？',['firemen','screens','books','memory']),
('kurt-mother-night','kurt-vonnegut','Mother Night','novel','长篇小说','1961',['身份','战乱','伦理'],'宣传者战后的自我辩护在广播、审判和战时行为的证据间摇摆。','公开行为和内心意图能否被彻底分开？',['broadcasts','trial','complicity','identity']),
('shirley-sundial','shirley-jackson','The Sundial','novel','哥特小说','1958',['家庭','信仰','荒诞'],'豪宅家族相信末日预言，食物、解释权和居住权成为权力实验。','末日信念如何把家庭变成封闭的政治秩序？',['prophecy','mansion','family hierarchy','apocalypse']),
('dashiell-glass-key','dashiell-hammett','The Glass Key','novel','犯罪小说','1931',['权力','友情','暴力'],'政治交易中的忠诚在友谊、暴力和选举网络中不断改变。','政治机器中的忠诚如何与友谊和暴力交换？',['political machine','Ned Beaumont','loyalty','violence']),
('raymond-farewell','raymond-chandler','Farewell, My Lovely','novel','侦探小说','1940',['城市','阶层','悬疑'],'私人寻人案牵出洛杉矶的种族、阶层和城市腐败。','街区差异如何改变证词的可信度与调查方向？',['Moose Malloy','Los Angeles','class','investigation']),
('patricia-deep-water','patricia-highsmith','Deep Water','novel','心理犯罪小说','1957',['婚姻','心理','暴力'],'婚姻表面的宽容掩护嫉妒、控制和谋杀，旁观者却将危险解释成社交趣味。','社交礼貌如何替婚姻中的控制和暴力掩护？',['marriage','jealousy','performance','violence']),
('eugene-mourning-electra','eugene-oneill','Mourning Becomes Electra','drama','戏剧三部曲','1931',['家庭','复仇','历史'],'美国内战后的家族史重写古希腊悲剧中的罪责、欲望和复仇。','古希腊悲剧如何转写为美国家庭和战争历史？',['Homecoming','The Hunted','The Haunted','family curse']),
('tennessee-summer-smoke','tennessee-williams','Summer and Smoke','drama','戏剧','1948',['欲望','信仰','家庭'],'南方小镇的礼仪、信仰和身体观念分裂两个旧友的生活道路。','礼仪如何成为两人靠近或拒绝的舞台动作？',['Alma','John','town square','transformation']),
('august-joe-turner','august-wilson','Joe Turner’s Come and Gone','drama','戏剧','1984',['迁徙','身份','信仰'],'大迁徙后的黑人旅客在寄宿房里重建名字、归属和精神生活。','迁徙者如何重建名字、归属和精神生活？',['boardinghouse','migration','Bynum','naming']),
('edith-custom-country','edith-wharton','The Custom of the Country','novel','长篇小说','1913',['婚姻','财富','阶层'],'社交野心借婚姻和消费重新安排阶层秩序。','婚姻策略如何改写新旧阶层的权力关系？',['Undine Spragg','marriage','money','social mobility']),
('willa-archbishop','willa-cather','Death Comes for the Archbishop','novel','历史小说','1927',['信仰','行旅','山水'],'新墨西哥的传教生活在语言、地形和文化接触中缓慢形成。','信仰实践如何在不同语言和地形中重新获得形式？',['New Mexico','mission','landscape','cultural encounter']),
]

added = 0
for ident, author_id, title, form, subform, year, topics, summary, idea, contents in items:
    if (author_id, title) in keys:
        continue
    author = by_id[author_id]
    query = urlencode({'q': f'ti:"{title}" au:"{author["name"]}"'})
    work = {'id': ident, 'title': title, 'authorId': author_id, 'form': form, 'subform': subform,
            'language': 'en', 'originalLanguage': 'en', 'country': author['country'], 'era': author['era'],
            'yearLabel': year, 'topics': topics, 'mood': 'still', 'mode': 'catalog', 'summary': summary,
            'idea': idea, 'reason': f'先从{contents[0]}入手，再看作品如何把人物与时代写成具体的经验。',
            'lines': [], 'translation': [], 'notes': [], 'contents': contents, 'tocLabel': 'Reading guide',
            'catalogReason': 'reference',
            'sources': [{'label': f'WorldCat bibliography · {title}', 'url': f'https://search.worldcat.org/search?{query}',
                         'detail': 'Search editions and holdings by author and title.', 'type': 'reference'}],
            'rights': {'text': 'This entry contains an original guide and bibliographic reference, not the work text.', 'pending': 'original'}}
    (works_dir / f'{ident}.json').write_text(json.dumps(work, ensure_ascii=False, indent=2) + '\n')
    added += 1

print('Added', added, 'catalog guides.')
