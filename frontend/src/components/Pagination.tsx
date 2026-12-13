import { Pagination as BootstrapPagination } from 'react-bootstrap'

type PaginationProps = {
  page: number
  hasPrev: boolean
  hasNext: boolean
  onPageChange: (page: number) => void
}

function Pagination({ page, hasPrev, hasNext, onPageChange }: PaginationProps) {
  if (!hasPrev && !hasNext) return null

  return (
    <BootstrapPagination className="justify-content-center my-4">
      <BootstrapPagination.Prev
        disabled={!hasPrev}
        onClick={() => onPageChange(page - 1)}
      />
      <BootstrapPagination.Item active>{page}</BootstrapPagination.Item>
      <BootstrapPagination.Next
        disabled={!hasNext}
        onClick={() => onPageChange(page + 1)}
      />
    </BootstrapPagination>
  )
}

export default Pagination
