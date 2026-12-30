from pathlib import Path
from urllib.parse import urlencode
import json

root = Path(__file__).resolve().parents[1]
content = root / 'src' / 'content'
works_dir = content / 'works'
authors = {author['id']: author for author in json.loads((content / 'authors.json').read_text())}

items = [
('marguerite-duras-blinding-absence','tahar-ben-jelloun','This Blinding Absence of Light','novel','中篇小说','2001','fr','Cette aveuglante absence de lumière','Linda Coverdale','This Blinding Absence of Light, 2001',['监禁','身体','信仰'],'摩洛哥秘密监狱中的囚徒以记忆、祈祷和口述故事抵抗长期隔绝。','在极端压迫中，记忆和语言如何维持人的尊严？',['prison','body','faith','oral stories']),
('assia-women-algiers','assia-djebar','Women of Algiers in Their Apartment','story','短篇小说集','1980','fr','Femmes d’Alger dans leur appartement','Marjolijn de Jager','Women of Algiers in Their Apartment, 1992',['女性','历史','城市'],'阿尔及利亚女性在殖民历史与独立后的城市生活中讲述身体、家庭和公共记忆。','谁能讲述战争和独立后女性的经验？',['colonial history','city women','body','memory']),
('hanan-zahra','hanan-al-shaykh','The Story of Zahra','novel','长篇小说','1980','ar','حكاية زهرة','Peter Ford','The Story of Zahra, 1986',['女性','战乱','家庭'],'贝鲁特战乱中的扎赫拉在家庭控制、身体创伤和情感关系间寻找出口。','战争如何进入女性身体和家庭内部的权力关系？',['family control','body','Beirut','choice']),
('naguib-palace-walk','naguib-mahfouz','Palace Walk','novel','长篇小说','1956','ar','بين القصرين','William M. Hutchins and Olive E. Kenny','Palace Walk, 1990',['家庭','城市','礼俗'],'开罗一户家庭在英国占领、父权规训与现代观念的冲突中经历三代人的变动。','家庭秩序如何映照殖民城市和现代国家的变化？',['Cairo','patriarchy','women','political change']),
('sadegh-three-drops','sadegh-hedayat','Three Drops of Blood','story','短篇小说集','1932','fa','سه قطره خون','Hasan Kamshad','Three Drops of Blood and Other Persian Stories, 1979',['心理','梦境','城市'],'海达雅特早期短篇以失眠、幻觉、孤独和荒诞日常描写现代人的精神裂隙。','何时叙述者的观察已经变成自身幻觉的一部分？',['asylum','urban loneliness','hallucination','unreliable voice']),
('simin-wandering-island','simin-daneshvar','The Wandering Island','novel','长篇小说','1992','fa','جزیره سرگردانی','M. R. Ghanoonparvar','Wandering Island, 1993',['历史','女性','社会'],'革命前后德黑兰女性知识者在爱情、家庭和政治理想之间作出选择。','政治变动如何改变知识女性对亲密关系和公共生活的想象？',['Tehran','women intellectuals','revolution','choice']),
('siburapha-behind-painting','siburapha','Behind the Painting','novel','长篇小说','1937','th','ข้างหลังภาพ','David Smyth','Behind the Painting and Other Stories, 1994',['爱情','身份','历史'],'泰国贵族女性与年轻学生在日本相遇，爱情被婚姻礼俗、阶层和时间压住。','个人情感怎样被阶层和婚姻制度安排？',['Tokyo','painting','marriage','memory']),
('nick-joaquin-mayday','nick-joaquin','May Day Eve and Other Stories','story','短篇小说集','1957','en',None,None,None,['城市','民俗','历史'],'马尼拉城市传说、家庭旧事和天主教节庆在菲律宾短篇中交错。','城市如何把民间信仰和殖民记忆留在家庭生活里？',['May Day Eve','The Summer Solstice','Manila','family memory']),
('tan-twan-gift-rain','tan-twan-eng','The Gift of Rain','novel','长篇小说','2007','en',None,None,None,['战争','家庭','历史'],'槟城青年与日本外交官的友谊在二战占领期间转为背叛和道德困境。','跨文化友谊在战争暴力中如何转为伦理负担？',['Penang','friendship','occupation','betrayal']),
('lim-fistful-colours','suchen-christine-lim','Fistful of Colours','novel','长篇小说','1993','en',None,None,None,['城市','族群','回忆'],'新加坡女艺术家的家庭记忆把多种族城市、殖民历史和个人创作连在一起。','一座多语城市如何在家庭记忆和艺术创作中被重新描绘？',['artist','family history','Singapore','multilingual city']),
('bao-ninh-sorrow-war','bao-ninh','The Sorrow of War','novel','长篇小说','1990','vi','Nỗi buồn chiến tranh','Phan Thanh Hảo and Frank Palmos','The Sorrow of War, 1994',['战乱','回忆','创作'],'越战幸存者基恩在记忆碎片中重写战友、爱情和写作。','创伤记忆为什么不按战争时间顺序返回？',['battlefield','lost love','memory','writing']),
('yoko-hotel-iris','yoko-ogawa','Hotel Iris','novel','中篇小说','1996','ja','ホテル・アイリス','Stephen Snyder','Hotel Iris, 2010',['欲望','权力','家庭'],'海边旅馆少女与年长翻译者之间的关系在依赖、控制和语言中摇摆。','语言和年龄差如何掩盖亲密关系中的权力差距？',['hotel','translator','desire','control']),
('tanizaki-key','junichiro-tanizaki','The Key','novel','中篇小说','1956','ja','鍵','Howard Hibbett','The Key, 1960',['婚姻','欲望','语言'],'夫妻通过未必会被读到的日记安排欲望和嫉妒，私人书写变成表演。','亲密关系如何通过被设计的书写互相操纵？',['diaries','marriage','desire','performance']),
('tanizaki-makioka','junichiro-tanizaki','The Makioka Sisters','novel','长篇小说','1943','ja','細雪','Edward G. Seidensticker','The Makioka Sisters, 1957',['家庭','女性','时代'],'大阪四姐妹在婚事、季节和家族衰变中守护旧生活方式。','家族仪式如何遮掩又暴露时代变化？',['four sisters','marriage','Osaka','seasonal ritual']),
('nora-soviet-milk','nora-ikstena','Soviet Milk','novel','长篇小说','2015','lv','Mātes piens','Margita Gailitis','Soviet Milk, 2018',['母女','政治','身体'],'苏联时期拉脱维亚母女在政治压抑、医疗制度和私人记忆中成长。','政治体制如何进入母女身体经验和代际关系？',['mother and daughter','Soviet Latvia','medicine','memory']),
('kertesz-fateless','imre-kertesz','Fatelessness','novel','长篇小说','1975','hu','Sorstalanság','Tim Wilkinson','Fatelessness, 2004',['战乱','回忆','成长'],'少年在集中营经历被叙述为一连串日常变化，挑战读者理解灾难的方式。','灾难怎样通过日常、平静的语言变得可怕？',['deportation','camp','boyhood','return']),
('cartarescu-solenoid','mircea-cartarescu','Solenoid','novel','长篇小说','2015','ro','Solenoid','Sean Cotter','Solenoid, 2022',['梦境','城市','身份'],'布加勒斯特教师在梦、城市与身体异变中寻找另一种现实出口。','梦境如何使制度化日常和肉身现实变得陌生？',['Bucharest','teacher','dreams','alternate reality']),
('gospodinov-physics-sorrow','georgi-gospodinov','The Physics of Sorrow','novel','长篇小说','2011','bg','Физика на тъгата','Angela Rodel','The Physics of Sorrow, 2015',['回忆','历史','家庭'],'叙述者在祖父、迷宫和欧洲历史间继承他人的悲伤。','个人记忆如何容纳别人的经历与集体创伤？',['grandfather','minotaur','memory','Europe']),
('kis-tomb-boris','danilo-kis','A Tomb for Boris Davidovich','story','短篇小说集','1976','sh','Grobnica za Borisa Davidoviča','Duska Mikic-Mitchell','A Tomb for Boris Davidovich, 1980',['历史','权力','回忆'],'七篇故事围绕革命者、暴力机器和被重写的档案展开。','历史档案如何让权力替死者编造身份？',['revolutionaries','archives','violence','false biography']),
('ugresic-baba-yaga','dubravka-ugresic','Baba Yaga Laid an Egg','novel','长篇小说','2008','hr','Baba Jaga je snijela jaje','Celia Hawkesworth','Baba Yaga Laid an Egg, 2009',['女性','疾病','神话'],'三段故事借巴巴雅加神话重看老年女性身体与照料关系。','民间神话如何反转对老年女性的恐惧和轻视？',['Baba Yaga','old age','women','care']),
]

added = 0
for item in items:
    ident, author_id, title, form, subform, year, lang, original, translator, edition, topics, summary, idea, contents = item
    path = works_dir / f'{ident}.json'
    if path.exists() or any(json.loads(existing_path.read_text()).get('authorId') == author_id and json.loads(existing_path.read_text()).get('title') == title for existing_path in works_dir.glob('*.json')):
        continue
    author = authors[author_id]
    query = urlencode({'q': f'ti:"{original or title}" au:"{author["name"]}"'})
    work = {
        'id': ident, 'title': title, 'authorId': author_id, 'form': form, 'subform': subform,
        'language': 'zh', 'originalLanguage': lang, 'country': author['country'], 'era': author['era'],
        'yearLabel': year, 'topics': topics, 'mood': 'still', 'mode': 'catalog', 'summary': summary,
        'idea': idea, 'reason': f'先从{contents[0]}入手，再看作品如何把人物和时代写成具体的经验。',
        'lines': [], 'translation': [], 'notes': [], 'contents': contents, 'tocLabel': '阅读线索（本站编写）',
        'catalogReason': 'reference',
        'sources': [{'label': f'WorldCat 版本检索 · {original or title}', 'url': f'https://search.worldcat.org/search?{query}', 'detail': '按题名和作者检索版本与馆藏。', 'type': 'reference'}],
        'rights': {'text': '本站提供独立撰写的导读和书目资料，未发布原文或第三方译文。', 'pending': 'original' if lang == 'en' else 'both'},
    }
    if original:
        work['originalTitle'] = original
        work['aliases'] = [original]
        work['englishTranslator'] = translator
        work['englishEdition'] = edition
    path.write_text(json.dumps(work, ensure_ascii=False, indent=2) + '\n')
    added += 1
print('added', added)
