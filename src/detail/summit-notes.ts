import type { Article } from '../server/article-schema'

const articleNotes: Record<string, string> = {
  'after-hike-local-food': '歩いたあとの寄り道も、今日の山の記憶の一部です。',
  'after-hike-museum': '気になった景色を、展示でもう一度たどってみるのも楽しみです。',
  'after-hike-onsen': '下山後の予定まで決めておくと、帰り道にもゆとりができます。',
  'beginner-low-mountain': '行き先を比べる時間も、最初の一歩をつくる大切な準備です。',
  'beginner-manners': '同じ道を歩く人のことを思うと、山の時間が少し気持ちよくなります。',
  'beginner-packing': '必要なものを並べると、出発の朝がぐっと軽くなります。',
  'condition-forecast-check': '空の様子は変わります。出発前にもう一度、最新の予報を見てください。',
  'condition-mountain-note': '地図で行き先を確かめる時間も、山の計画を楽しむ一部です。',
  'condition-trail-note': 'コースの最新情報を確認してから、気持ちよく出発してください。',
  'gear-lighting': '明かりの準備は、予定を楽しむための頼もしい支度です。',
  'gear-pack': '自分に合う持ち方を探す時間も、山歩きの楽しみのひとつです。',
  'gear-rainwear': '雨の日の装備は、無理をしないための選択肢を増やしてくれます。',
  'meal-curry-udon': '温かい一杯を思い浮かべると、休憩の時間が待ち遠しくなります。',
  'meal-hot-drink': '温かい飲み物でひと息つく時間を、ゆっくり楽しんでください。',
  'meal-simple-snack': '小さな楽しみを一つ用意すると、休憩の景色が少し変わります。',
  'rumor-cloud-cafe': '山のうわさは、景色を想像するための小さな入り口です。',
  'rumor-echo': '声を出す前に、山の静けさにも少し耳をすませてみてください。',
  'rumor-singing-stone': '気になるうわさは、次の山の想像をふくらませてくれます。',
  'season-leaves': '山の色の移ろいを見つけながら、歩く時間を楽しんでください。',
  'season-snow': '冬の山は条件が変わりやすいので、無理のない予定で楽しみましょう。',
  'season-sunrise': '朝の光を待つ時間も、山で出会う景色の一部です。',
}

const categoryNotes: Record<Article['category'], string> = {
  condition: '出発前の確認を、落ち着いて一つずつ進めてください。',
  season: '今日だけの季節の気配を、ゆっくり探してみてください。',
  beginner: '自分のペースで準備することが、気持ちのよい一日につながります。',
  meal: '楽しみにしている味があると、休憩の時間が少し特別になります。',
  gear: '使いやすい道具を選ぶ時間も、山へ向かう楽しみのひとつです。',
  'after-hike': '山を降りたあとまで含めて、今日の時間を楽しんでください。',
  rumor: '想像を楽しみながら、山の静かな魅力にも目を向けてみてください。',
}

export function summitNoteFor(article: Pick<Article, 'id' | 'category'>, note?: string) {
  return note?.trim() || articleNotes[article.id] || categoryNotes[article.category]
}
