import { Lalezar, Rubik } from 'next/font/google'

export const rubikFont = Rubik({
  weight: ['500', '600', '700', '800'],
  subsets: ['arabic'],
  variable: '--rubik-font',
  display: 'block',
})

export const lalezarFont = Lalezar({
  weight: ['400'],
  subsets: ['arabic'],
  variable: '--lalezar-font',
  display: 'block',
})
