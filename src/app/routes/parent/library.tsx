import { useT } from '@/lib/i18n'
import { LibraryView } from '@/features/library/components/library-view'

export default function Library() {
  return <LibraryView title={useT().library.title} />
}
