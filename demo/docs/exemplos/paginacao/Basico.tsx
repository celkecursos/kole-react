import { useState } from 'react';
import { Pagination } from '../../../../src';

export default function Exemplo() {
  const [pagina, setPagina] = useState(3);
  const [tamanho, setTamanho] = useState(20);

  return (
    <Pagination
      total={487}
      page={pagina}
      size={tamanho}
      onPageChange={setPagina}
      onSizeChange={(t) => {
        setTamanho(t);
        setPagina(1);
      }}
    />
  );
}
