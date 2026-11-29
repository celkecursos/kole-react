import { useState } from 'react';
import { Pagination } from '../../../../src';

export default function Example() {
  const [page, setPage] = useState(3);
  const [size, setSize] = useState(20);

  return (
    <Pagination
      total={487}
      page={page}
      size={size}
      onPageChange={setPage}
      onSizeChange={(t) => {
        setSize(t);
        setPage(1);
      }}
    />
  );
}
