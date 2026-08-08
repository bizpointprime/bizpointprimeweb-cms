import Image from 'next/image'
import logo from './logo.png'

export default function Logo() {
  return (
    <Image
      src={logo}
      alt="Bizpoint Prime"
      height={38}
      style={{ height: 38, width: 'auto' }}
      priority
    />
  )
}
