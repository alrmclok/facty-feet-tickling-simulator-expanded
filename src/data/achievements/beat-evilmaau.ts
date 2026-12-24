import { defineAchievement } from '../../core/define'
export default defineAchievement({ id: 'beat-evilmaau', order: 10, name: 'Maau down', desc: 'Beat EvilMaau.', check: (s) => s.flags.evilBeaten === true })
