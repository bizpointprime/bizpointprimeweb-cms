import Image from 'next/image'
import logo from './logo.png'

export default function Icon() {
  return <Image src={logo} alt="Bizpoint Prime" height={24} style={{ height: 24, width: 'auto' }} />
}
