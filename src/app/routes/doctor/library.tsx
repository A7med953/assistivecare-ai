import { useT } from '@/lib/i18n'
import { LibraryView } from '@/features/library/components/library-view'

export default function DoctorLibrary() {
  return <LibraryView title={useT().library.drTitle} />
}
