import axios from 'axios';
import React from 'react'

export default async function Layout({ children, filters, params }) {

    return (
        <div>
            <div>{children}</div>
        </div>
    )
}
